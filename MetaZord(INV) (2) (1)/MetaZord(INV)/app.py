import eventlet
eventlet.monkey_patch()
from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
import sqlite3
import os
from datetime import datetime, timedelta
import json
import requests
import pandas as pd
from io import BytesIO
from flask import send_file
import re
try:
    from paddleocr import PaddleOCR
    import numpy as np
    from PIL import Image
    import cv2
    from fuzzywuzzy import process, fuzz
    # Initialize PaddleOCR lazily inside the route to prevent blocking server start
    paddle_engine = None
    OCR_AVAILABLE = True
    print("AI OCR Engine (PaddleOCR) - Loaded & Ready")
except ImportError:
    OCR_AVAILABLE = False
    print("AI OCR Engine - NOT FOUND (Please run pip install paddleocr paddlepaddle)")
from flask_cors import CORS
from flask_socketio import SocketIO, emit

app = Flask(__name__)
app.secret_key = 'astarx_health_center_secret_key'
DATABASE = 'astarx.db'
CORS(app) 
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='eventlet')
OLLAMA_API_URL = "http://127.0.0.1:11434/api/generate"
OLLAMA_MODEL = "gemma3:1b" 
NEWS_API_KEY = "ce8060a71ef8421199f4d5547474fff7"

def get_real_news(city):
    try:
        query = f'"{city}" AND (health OR hospital OR disease OR fever OR outbreak)'
        url = f"https://newsapi.org/v2/everything?q={query}&sortBy=relevancy&language=en&apiKey={NEWS_API_KEY}"
        
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            articles = response.json().get('articles', [])
            exclude_keywords = ['upsc', 'budget', 'tariff', 'exam', 'stabbed', 'arrested', 'murder', 'police', 'accident', 'court', 'election', 'robbery', 'killed']
            priority_keywords = ['fever', 'outbreak', 'virus', 'flu', 'cases rising', 'medical alert', 'health alert', 'epidemic', 'infection']
            
            for article in articles:
                title_desc = (article['title'] + (article['description'] or "")).lower()
                if any(p in title_desc for p in priority_keywords) and not any(e in title_desc for e in exclude_keywords):
                    return f"🚨 HEALTH ALERT: {article['title']} - {article['description'][:150]}..."
            
            for article in articles:
                title_desc = (article['title'] + (article['description'] or "")).lower()
                if not any(e in title_desc for e in exclude_keywords):
                    return f"{article['title']} - {article['description'][:150]}..."
        
        return f"No specific health alerts for {city} today. General health conditions remain stable."
    except:
        return "Stable health conditions in the region."

def call_ollama(prompt):
    print(f"DEBUG: Calling Ollama ({OLLAMA_MODEL})...")
    try:
        payload = {
            "model": OLLAMA_MODEL,
            "prompt": prompt,
            "stream": False
        }
        response = requests.post(OLLAMA_API_URL, json=payload, timeout=(10, 180))
        
        if response.status_code == 200:
            return response.json().get('response', '')
        else:
            return f"Ollama Error (Status {response.status_code})."
    except requests.exceptions.Timeout:
        return "AI is taking too long to respond. Your computer might be struggling with Llama3. Try a lighter model like 'phi3'."
    except Exception as e:
        return f"Ollama Connection Error: {str(e)}. (Is Ollama app running?)"

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row  
    return conn

def log_action(action, table=None, record_id=None, old_val=None, new_val=None, connection=None):
    user_id = session.get('user_id')
    
    conn = connection if connection else get_db_connection()
    
    conn.execute("""
        INSERT INTO audit_logs (user_id, action, table_name, record_id, old_value, new_value)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (user_id, action, table, record_id, old_val, new_val))
    
    if not connection:
        conn.commit()
        conn.close()

def init_db():
    conn = get_db_connection()
    try:
        with open('database.sql', 'r') as f:
            conn.executescript(f.read())
        conn.commit()
        print("Database schema verified/initialized.")
    except Exception as e:
        print(f"Error initializing database: {e}")
    finally:
        conn.close()

@app.route('/')
def index():
    return jsonify({'message': 'ASTAR-X Health System API is Running', 'v': '2.0-react-ready'})

@app.route('/logout')
def logout():
    session.clear()
    return jsonify({'status': 'logged_out'})

@app.route('/api/update_location', methods=['POST'])
def update_location():
    data = request.json
    city = data.get('city')
    conn = get_db_connection()
    conn.execute("UPDATE center_config SET location_city = ? WHERE id = 1", (city,))
    conn.commit()
    conn.close()
    socketio.emit('location_updated', {'city': city})
    return jsonify({'status': 'success'})

@app.route('/api/reverse_geocode', methods=['POST'])
def reverse_geocode():
    data = request.json
    lat = data.get('lat')
    lon = data.get('lon')
    
    headers = {'User-Agent': 'ASTAR-X Health System/1.0'}
    url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}"
    
    try:
        response = requests.get(url, headers=headers, timeout=5)
        if response.status_code == 200:
            res_data = response.json()
            address = res_data.get('address', {})
            city = address.get('city') or address.get('town') or address.get('village') or address.get('suburb') or "Unknown"
            return jsonify({'city': city})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
    return jsonify({'city': 'Unknown'})

@app.route('/api/ocr_scan', methods=['POST'])
def ocr_scan():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    try:
        raw_text = ""
        if OCR_AVAILABLE:
            global paddle_engine
            if paddle_engine is None:
                print("DEBUG: Initializing PaddleOCR Engine (First use)...")
                # use_angle_cls detects text orientation, lang='en' for English
                paddle_engine = PaddleOCR(use_angle_cls=True, lang='en', show_log=False)
                
            print(f"DEBUG: Processing image {file.filename} with YOLO-Powered PaddleOCR...")
            
            # Read image
            img_bytes = file.read()
            img_np = cv2.imdecode(np.frombuffer(img_bytes, np.uint8), cv2.IMREAD_COLOR)
            
            # Step 1: PaddleOCR Extraction
            result = paddle_engine.ocr(img_np, cls=True)
            
            text_lines = []
            if result and result[0]:
                for line in result[0]:
                    text_lines.append(line[1][0]) # Extract text only
            
            raw_text = "\n".join(text_lines)
            print(f"DEBUG: PaddleOCR Extraction complete. Found {len(text_lines)} segments.")
        else:
            return jsonify({'error': 'OCR Engine not available'}), 500

        # Step 2: Blind AI Extraction (AI identifies medicines without seeing inventory)
        # This prevents the AI from getting confused or hallucinating from the list.
        blind_prompt = f"""
        Extract ONLY the names of the medicines from this medical bill text.
        
        OCR TEXT:
        \"\"\"
        {raw_text}
        \"\"\"
        
        INSTRUCTIONS:
        1. List only the unique names of the medicines, one per line.
        2. DO NOT extract addresses, phone numbers, or metadata.
        3. Keep the names short (e.g., "Paracetamol", "Amoxicillin").
        
        FORMAT:
        - [Medicine Name]
        
        If no medicines found, respond with "NONE".
        """
        
        ai_raw_list = []
        try:
            ai_response = call_ollama(blind_prompt)
            print(f"DEBUG: AI Blind Extraction: {ai_response}")
            if ai_response and 'NONE' not in ai_response.upper():
                for line in ai_response.split('\n'):
                    cleaned = re.sub(r'[^a-zA-Z0-9\s-]', '', line).strip()
                    if cleaned and len(cleaned) > 3:
                        ai_raw_list.append(cleaned)
        except Exception as e:
            print(f"Blind AI Error: {e}")

        # Step 3: Python Fuzzy Matching (Match AI findings to real inventory)
        conn = get_db_connection()
        products_all = conn.execute("SELECT id, product_name, current_stock, selling_price, gst_rate FROM products").fetchall()
        products_dict = {p['product_name']: dict(p) for p in products_all}
        conn.close()
        
        matched_items = []
        matched_ids = set()
        
        for ai_name in ai_raw_list:
            # Match the AI-extracted name against all product names in DB
            match_results = process.extractOne(ai_name, products_dict.keys(), scorer=fuzz.token_set_ratio)
            
            if match_results:
                best_name, score = match_results
                if score >= 75: # Confidence threshold for fuzzy match
                    best_match = products_dict[best_name]
                    
                    if best_match['id'] not in matched_ids:
                        matched_ids.add(best_match['id'])
                        matched_items.append({
                            'id': best_match['id'],
                            'product_name': best_match['product_name'],
                            'current_stock': best_match['current_stock'],
                            'selling_price': best_match['selling_price'],
                            'gst_rate': best_match['gst_rate'] if 'gst_rate' in best_match.keys() else 12.0,
                            'dosage': 'Verified',
                            'frequency': 'N/A',
                            'days': '1',
                            'qty': 1
                        })
                        print(f"DEBUG: Matched '{ai_name}' to '{best_name}' (Score: {score})")

        return jsonify({
            'success': True,
            'medicines': matched_items,
            'raw_text': raw_text
        })
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500



@app.route('/api/get_location')
def get_location():
    conn = get_db_connection()
    config = conn.execute("SELECT location_city FROM center_config WHERE id = 1").fetchone()
    conn.close()
    return jsonify({'city': config['location_city'] if config else 'Unknown'})

@app.route('/api/dashboard_stats')
def dashboard_stats():
    conn = get_db_connection()
    total_assets = conn.execute("SELECT SUM(current_stock * unit_price) FROM products").fetchone()[0] or 0
    today = datetime.now().strftime('%Y-%m-%d')
    daily_revenue = conn.execute("SELECT SUM(total_amount) FROM sales WHERE date = ?", (today,)).fetchone()[0] or 0
    bill_count = conn.execute("SELECT COUNT(*) FROM sales WHERE date = ?", (today,)).fetchone()[0] or 0
    
    expiry_count = conn.execute("SELECT COUNT(*) FROM products WHERE expiry_date IS NOT NULL AND date(expiry_date) <= date('now', '+30 days')").fetchone()[0] or 0
    
    low_stock_count = conn.execute("SELECT COUNT(*) FROM products WHERE current_stock <= low_stock_limit").fetchone()[0] or 0

    conn.close()
    return jsonify({
        'total_assets': f"{total_assets:,.2f}",
        'daily_revenue': f"{daily_revenue:,.2f}",
        'active_bills': bill_count,
        'expiry_count': expiry_count,
        'low_stock_count': low_stock_count
    })

@app.route('/api/sales_chart')
def sales_chart_data():
    conn = get_db_connection()
    today = datetime.now().strftime('%Y-%m-%d')
    query = """
        SELECT strftime('%H', created_at) as hour, SUM(total_amount) as total 
        FROM sales 
        WHERE date = ? 
        GROUP BY hour
    """
    rows = conn.execute(query, (today,)).fetchall()
    conn.close()
    
    labels = [f"{i:02d}:00" for i in range(8, 23)]
    data_map = {row['hour']: row['total'] for row in rows}
    dataset = [data_map.get(f"{i:02d}", 0) for i in range(8, 23)]
    
    return jsonify({'labels': labels, 'data': dataset})

@app.route('/api/audit_logs')
def get_audit_logs():
    conn = get_db_connection()
    logs = conn.execute("""
        SELECT a.*, u.username 
        FROM audit_logs a 
        LEFT JOIN users u ON a.user_id = u.id 
        ORDER BY a.timestamp DESC LIMIT 10
    """).fetchall()
    conn.close()
    return jsonify([dict(ix) for ix in logs])

@app.route('/api/sales_summary')
def sales_summary():
    conn = get_db_connection()
    recent = conn.execute("SELECT * FROM sales ORDER BY created_at DESC LIMIT 5").fetchall()
    top_products = conn.execute("""
        SELECT p.product_name, SUM(si.quantity) as total_qty 
        FROM sale_items si
        JOIN products p ON si.product_id = p.id
        GROUP BY p.id ORDER BY total_qty DESC LIMIT 1
    """).fetchone()
    
    conn.close()
    return jsonify({
        'recent_sales': [dict(ix) for ix in recent],
        'top_product': top_products['product_name'] if top_products else "N/A",
        'top_qty': top_products['total_qty'] if top_products else 0
    })

@app.route('/api/products')
def get_products():
    conn = get_db_connection()
    products = conn.execute("SELECT * FROM products").fetchall()
    conn.close()
    return jsonify([dict(ix) for ix in products])

@app.route('/api/add_stock', methods=['POST'])
def add_stock():
    data = request.json
    p_id = data.get('product_id')
    qty = int(data.get('quantity'))
    batch = data.get('batch_no')
    expiry = data.get('expiry_date')
    
    conn = get_db_connection()
    product = conn.execute("SELECT * FROM products WHERE id = ?", (p_id,)).fetchone()
    
    if product:
        new_stock = product['current_stock'] + qty
        conn.execute("""
            UPDATE products 
            SET current_stock = ?, batch_no = ?, expiry_date = ?
            WHERE id = ?
        """, (new_stock, batch, expiry, p_id))
        conn.commit()
        
        log_action('ADD_STOCK', 'products', p_id, str(product['current_stock']), str(new_stock))
        conn.close()
        
        socketio.emit('inventory_updated', {'product_id': p_id, 'new_stock': new_stock})
        
        return jsonify({'status': 'success', 'new_stock': new_stock})
    return jsonify({'error': 'Product not found'}), 404

@app.route('/api/process_sale', methods=['POST'])
def process_sale():
    data = request.json
    customer = data.get('customer_name')
    items = data.get('items')
    
    conn = get_db_connection()
    total_bill = 0
    total_tax = 0
    
    bill_no = f"BILL-{datetime.now().strftime('%Y%m%d%H%M%S')}"
    cur = conn.cursor()
    cur.execute("INSERT INTO sales (bill_no, customer_name, date) VALUES (?, ?, ?)", 
               (bill_no, customer, datetime.now().strftime('%Y-%m-%d')))
    sale_id = cur.lastrowid
    
    for item in items:
        p_id = item['product_id']
        qty = int(item['quantity'])
        
        prod = conn.execute("SELECT * FROM products WHERE id = ?", (p_id,)).fetchone()
        if prod and prod['current_stock'] >= qty:
            price = prod['selling_price']
            tax_rate = prod['gst_rate']
            base_price = (price * qty) / (1 + (tax_rate/100))
            tax_amt = (price * qty) - base_price
            
            cur.execute("""
                INSERT INTO sale_items (sale_id, product_id, quantity, price, tax_rate, tax_amount)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (sale_id, p_id, qty, price, tax_rate, tax_amt))
            
            new_stock = prod['current_stock'] - qty
            cur.execute("UPDATE products SET current_stock = ? WHERE id = ?", (new_stock, p_id))
            
            total_bill += (price * qty)
            total_tax += tax_amt
            log_action('SALE', 'products', p_id, str(prod['current_stock']), str(new_stock), connection=conn)
        else:
            conn.rollback()
            return jsonify({'error': f"Insufficient stock for {prod['product_name']}"}), 400
            
    cur.execute("UPDATE sales SET total_amount = ?, tax_amount = ? WHERE id = ?", (total_bill, total_tax, sale_id))
    conn.commit()
    conn.close()
    
    socketio.emit('inventory_updated', {'type': 'sale'})
    socketio.emit('sales_updated', {'bill_no': bill_no, 'total_amount': total_bill})
    
    return jsonify({'status': 'success', 'bill_no': bill_no})

@app.route('/api/expiry_alerts')
def expiry_alerts():
    conn = get_db_connection()
    alerts = conn.execute("""
        SELECT * FROM products 
        WHERE expiry_date IS NOT NULL 
        AND date(expiry_date) <= date('now', '+30 days')
    """).fetchall()
    conn.close()
    return jsonify([dict(ix) for ix in alerts])

@app.route('/api/export/inventory')
def export_inventory():
    conn = get_db_connection()
    df = pd.read_sql_query("SELECT * FROM products", conn)
    conn.close()
    
    output = BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name='Inventory')
    output.seek(0)
    
    return send_file(output, as_attachment=True, download_name="ASTAR-X_Inventory.xlsx")

@app.route('/api/chat', methods=['POST'])
def chat():
    user_message = request.json.get('message')
    if not user_message:
        return jsonify({'error': 'No message provided'}), 400

    conn = get_db_connection()
    products = conn.execute("SELECT product_name, current_stock, low_stock_limit FROM products").fetchall()
    conn.close()
    
    stock_info = "\n".join([f"- {p['product_name']}: {p['current_stock']} units (Threshold: {p['low_stock_limit']})" for p in products])

    system_prompt = f"""
    You are an AI assistant for the ASTAR-X pharmacy / health-center inventory system.

    Your job is to explain the status and predictions in a clear, human and short way for a non-technical store manager.

    Use only the data given below.
    Do NOT invent numbers.
    Do NOT mention any AI or model names.

    CURRENT INVENTORY DATA:
    {stock_info}
    
    Instructions:
    1. Answer the user's question directly.
    2. If they ask about status, say whether the stock is sufficient or not.
    3. Briefly explain why (sales trend or news impact).
    4. Finally give one simple action suggestion.

    Reply in 3 to 4 short sentences only.
    Tone must be professional and friendly.

    User Inquiry: {user_message}
    """
    
    try:
        response_text = call_ollama(system_prompt)
        return jsonify({'response': response_text})
    except Exception as e:
        return jsonify({'response': f"AI Error: {str(e)}"}), 500

@app.route('/api/ai_analytics')
def ai_analytics():
    conn = get_db_connection()
    products = conn.execute("SELECT product_name, current_stock, low_stock_limit, category FROM products").fetchall()
    config = conn.execute("SELECT * FROM center_config WHERE id = 1").fetchone()
    conn.close()

    location = config['location_city'] if config else "your area"
    news_reason = get_real_news(location)
    
    low_stock_critical = [p['product_name'] for p in products if p['current_stock'] <= p['low_stock_limit']]
    
    current_month = datetime.now().strftime('%B')
    
    inventory_summary = ", ".join([f"{p['product_name']} ({p['current_stock']})" for p in products[:15]])
    
    prompt = f"""
    You are the ASTAR-X Strategic AI Health Assistant.
    
    CONTEXT:
    Current Month: {current_month} ({location} region)
    Regional Health Trends: {news_reason}
    
    INVENTORY SNAPSHOT:
    {inventory_summary}
    
    CRITICAL GAPS: {', '.join(low_stock_critical) if low_stock_critical else 'All baseline stocks OK'}
    
    TASK:
    Analyze the health risks for {current_month} in {location}. 
    Identify which medicines will see a surge in demand due to the current climate (e.g., monsoon, summer heat, winter flu).
    EXPLICITLY tell the pharmacy manager which medicines they need to order EXTRA STOCK for right now to avoid shortages.
    
    RESPONSE FORMAT:
    - 🗓️ CLIMATE ALERT: (Health impact of {current_month}'s weather)
    - 💊 EXTRA STOCK REQUIRED: (List 3-4 specific medicines or categories to stock up on)
    - 💡 PRO-TIP: (One strategic business advice for this month)
    
    Keep it concise (4-5 lines), professional, and data-driven.
    """

    try:
        analysis_text = call_ollama(prompt)
        return jsonify({
            'analysis': analysis_text, 
            'news': news_reason,
            'month': current_month
        })
    except Exception as e:
        return jsonify({'analysis': f"Error: {str(e)}"}), 500

@app.route('/api/check_interactions', methods=['POST'])
def check_interactions():
    med_list = request.json.get('medicines', [])
    if len(med_list) < 2:
        return jsonify({'status': 'safe', 'message': 'Individual medicine check complete.'})

    med_names = ", ".join(med_list)
    
    prompt = f"""
    You are an Expert AI Pharmacist Drug Safety Guard.
    
    PATIENT CART: {med_names}
    
    TASK: Check if any of these medicines have dangerous interactions when taken together.
    
    INSTRUCTIONS:
    1. If there is a MAJOR or MODERATE interaction, provide a clear red warning.
    2. If there are no known significant interactions, simply respond "SAFE".
    3. Be concise. One or two sentences max.
    
    FORMAT:
    STATUS: [SAFE or WARNING]
    MESSAGE: [Your warning or SAFE]
    """

    try:
        response_text = call_ollama(prompt)
        status = "WARNING" if "WARNING" in response_text.upper() else "SAFE"
        clean_msg = response_text.replace("STATUS: WARNING", "").replace("STATUS: SAFE", "").replace("MESSAGE:", "").strip()
        
        return jsonify({
            'status': status.lower(),
            'message': clean_msg
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': f"Safety Engine Error: {str(e)}"}), 500

@app.route('/inventory/purchase_orders')
def inventory_purchase_orders():
    if session.get('role') not in ['inventory', 'admin']:
        return redirect(url_for('dashboard'))
    return render_template('inventory/purchase_orders.html')

@app.route('/api/purchase_orders')
def get_purchase_orders():
    conn = get_db_connection()
    pos = conn.execute("SELECT * FROM purchase_orders ORDER BY created_at DESC").fetchall()
    
    result = []
    for po in pos:
        items = conn.execute("""
            SELECT pi.*, p.product_name 
            FROM po_items pi 
            JOIN products p ON pi.product_id = p.id 
            WHERE pi.po_id = ?
        """, (po['id'],)).fetchall()
        
        po_dict = dict(po)
        po_dict['items'] = [dict(ix) for ix in items]
        result.append(po_dict)
        
    conn.close()
    return jsonify(result)

@app.route('/api/generate_auto_pos', methods=['POST'])
def generate_auto_pos():
    conn = get_db_connection()
    today = datetime.now().strftime('%Y-%m-%d')
    near_expiry_date = (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d')

    low_stock_items = conn.execute("""
        SELECT * FROM products 
        WHERE current_stock <= low_stock_limit
        OR (expiry_date IS NOT NULL AND expiry_date <= ?)
    """, (near_expiry_date,)).fetchall()
    
    if not low_stock_items:
        conn.close()
        return jsonify({'status': 'no_items', 'message': 'All inventory levels are healthy and within safe expiry periods.'})
    
    config = conn.execute("SELECT * FROM center_config WHERE id = 1").fetchone()
    vendor_name = config['default_vendor_name'] if config else "ASTAR-X Global Pharma"
    
    po_no = f"PO-{datetime.now().strftime('%Y%m%d%H%M')}"
    cur = conn.cursor()
    cur.execute("INSERT INTO purchase_orders (po_no, vendor_name, date, status) VALUES (?, ?, ?, ?)",
               (po_no, vendor_name, datetime.now().strftime('%Y-%m-%d'), 'Draft'))
    po_id = cur.lastrowid
    
    total_po_amount = 0
    items_added = []
    
    for item in low_stock_items:
        is_expired = item['expiry_date'] and item['expiry_date'] <= today
        effective_stock = 0 if is_expired else item['current_stock']
        
        order_qty = max(100, item['opening_stock'] - effective_stock)
        unit_cost = item['unit_price']
        total_item_cost = order_qty * unit_cost
        
        cur.execute("""
            INSERT INTO po_items (po_id, product_id, quantity, unit_cost)
            VALUES (?, ?, ?, ?)
        """, (po_id, item['id'], order_qty, unit_cost))
        
        total_po_amount += total_item_cost
        reason = "Expired" if is_expired else ("Near Expiry" if item['expiry_date'] <= near_expiry_date else "Low Stock")
        items_added.append(f"{item['product_name']} ({reason})")
        
    cur.execute("UPDATE purchase_orders SET total_amount = ? WHERE id = ?", (total_po_amount, po_id))
    conn.commit()
    conn.close()
    
    return jsonify({
        'status': 'success',
        'po_no': po_no,
        'item_count': len(items_added),
        'items': items_added,
        'total': total_po_amount
    })

if __name__ == '__main__':
    init_db()
    socketio.run(app, debug=True, port=5000)
