# frontend_server.py
import http.server
import socketserver
import os

PORT = 8000

# Change to your frontend directory
os.chdir("C:/Users/Usman/Desktop/Malicious PDF Detector/Frontend")

Handler = http.server.SimpleHTTPRequestHandler

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"🌐 Frontend running at: http://localhost:{PORT}")
    print(f"📁 Serving from: {os.getcwd()}")
    print("🔒 Backend should be at: http://localhost:5001")
    print("\nPress Ctrl+C to stop")
    httpd.serve_forever()