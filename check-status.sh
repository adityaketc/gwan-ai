#!/bin/bash

echo "========================================"
echo "   GWAN APP STATUS CHECK"
echo "========================================"
echo ""

echo "📊 Services Status:"
sudo supervisorctl status | grep -E "(frontend|backend|mongodb)"
echo ""

echo "🔧 Backend Health:"
curl -s http://localhost:8001/api/health | python3 -m json.tool 2>/dev/null || echo "Backend not responding"
echo ""

echo "🌐 Frontend Status:"
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is running on http://localhost:3000"
else
    echo "❌ Frontend is not responding"
fi
echo ""

echo "💾 MongoDB Status:"
if pgrep -x mongod > /dev/null; then
    echo "✅ MongoDB is running"
else
    echo "❌ MongoDB is not running"
fi
echo ""

echo "📂 Directory Structure:"
ls -la /app/ | grep -E "(backend|frontend)" | awk '{print "  " $9}'
echo ""

echo "========================================"
echo "   Preview URL:"
echo "   https://d9aba242-f4ed-4798-9369-33e97e4f803c.preview.emergentagent.com"
echo "========================================"
