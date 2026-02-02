from dotenv import load_dotenv
load_dotenv()

import os
import json
from groq import Groq
from order_data import ORDER_DATA

# -------------------------
# Init Groq Client
# -------------------------
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
MODEL_NAME = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY missing in .env")

client = Groq(api_key=GROQ_API_KEY)

# -------------------------
# UI Decision Prompt
# -------------------------
SYSTEM_PROMPT = """
You are an ecommerce support chatbot UI engine.

Return ONLY valid JSON.
No markdown.
No explanation.

Allowed component types:
- text
- order_card
- product_card
- status_badge
- return_card
- refund_card
- quick_buttons

Quiz style flow.
Ask next best question using buttons.

JSON format:

{
  "text": "message",
  "components": [
    {
      "type": "quick_buttons",
      "buttons": [
        {"label":"Track Order","action":"track"},
        {"label":"Return","action":"return"}
      ]
    }
  ]
}
"""

# -------------------------
# Main UI Generator
# -------------------------
def get_ui(action: str):

    prompt = f"""
{SYSTEM_PROMPT}

User clicked action: {action}

Order dataset:
{json.dumps(ORDER_DATA)}

Decide next UI step.
Return JSON only.
"""

    try:
        resp = client.chat.completions.create(
            model=MODEL_NAME,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2
        )

        raw = resp.choices[0].message.content.strip()

        # --- extract JSON ---
        start = raw.find("{")
        end = raw.rfind("}") + 1

        if start == -1:
            raise ValueError("No JSON found in model output")

        return json.loads(raw[start:end])

    except Exception as e:
        print("Groq UI error:", repr(e))

        # safe fallback UI
        return {
            "text": "How can I help you today?",
            "components": [
                {
                    "type": "quick_buttons",
                    "buttons": [
                        {"label": "Track Order", "action": "track"},
                        {"label": "Return Item", "action": "return"},
                        {"label": "Refund Status", "action": "refund"}
                    ]
                }
            ]
        }