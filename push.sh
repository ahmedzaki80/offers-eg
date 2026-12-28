#!/bin/bash
set -u
DEVICE="5b08e73b7dbb0ec93d59be5337ee0f0c63fe5c93"
CLIENT="178c6fc778ccc68e1d6a"

curl -s -X POST https://github.com/login/oauth/access_token \
  -H "Accept: application/json" \
  -d "client_id=$CLIENT&device_code=$DEVICE&grant_type=urn:ietf:params:oauth:grant-type:device_code" \
  -o /tmp/gh3.json

TOKEN=$(python3 -c "import json;d=json.load(open('/tmp/gh3.json'));print(d.get('access_token',''))")
if [ -z "$TOKEN" ]; then
  python3 -c "import json;d=json.load(open('/tmp/gh3.json'));print('PENDING:',d.get('error'))"
  exit 0
fi

echo "authorized"

curl -s -X POST https://api.github.com/user/repos \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -d '{"name":"offers-eg","private":false,"description":"Local offers and discounts platform for Egypt"}' \
  -o /tmp/repo.json

python3 -c "
import json
d=json.load(open('/tmp/repo.json'))
print('repo:', d.get('full_name') or d.get('message'))
print('html:', d.get('html_url',''))
"

cd /workspace/offers-eg
git branch -M main 2>/dev/null || true
git -c http.extraheader="Authorization: Bearer $TOKEN" push https://github.com/ahmedzaki80/offers-eg.git main 2>&1 | tail -3
echo "push_exit=$?"
