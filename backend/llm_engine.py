import os
import json
from dotenv import load_dotenv
from groq import Groq
from order_data import ORDER_DATA

load_dotenv()
 
# -----------------------
# Groq Setup
# -----------------------
client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL_NAME = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")

# -----------------------
# Single User Memory
# -----------------------
CHAT_HISTORY = []

def add_history(question, answer):
    CHAT_HISTORY.append({
        "question": question,
        "answer": answer
    })

def get_history():
    return CHAT_HISTORY


# -----------------------
# Prompt
# -----------------------
FLOW_RULES = """
CUSTOMER SERVICE FLOWCHART LOGIC:

1. INITIAL CONTACT (Track My Order):
   - Customer contacts to know current order/tracking status
   - Check Estimated Delivery Date from order data
   - Determine if delivery is URGENT (within SLA) or STANDARD
   
2. WITHIN ESTIMATED DELIVERY DATE:
   - Inform customer using current status and location
   - Tell PDD (Promised Delivery Date) and RTO status if breached
   - Place holder for location and status
   - Place holder for item status from Admin Panel

3. CUSTOMER DECIDING ON URGENT DELIVERY:
   Decision Point: "Customer deciding on urgent delivery"
   - YES path:
     * Check Edge Case conditions
     * If Edge Case: EOD of same day, SLA breached EDP followed
     * Create sub-ticket and route to Urgent Delivery team
     * Escalate delivery service (not currently available)
   - NO path:
     * Assurance on timeline of delivery
     * Create sub-ticket and route for Urgent Delivery

4. URGENT DELIVERY (within SLA):
   Prerequisites:
   - Item status: Actionable
   - Order on track within expected delivery date
   - Expedited delivery service available in the area
   
   Actions:
   - Only create ticket when customer insists/reveals urgency
   - Take screenshot before creating
   - Ask customer: "Is there anything else I may help you with today?"

5. PREPAID ORDER PATH:
   Decision: "Prepaid Order"
   - YES: Share refund TAT per escrow payment account
   - NO: Continue to assistance check
   
6. FURTHER ASSISTANCE CHECK:
   Ask: "Is there anything else I may help you with today?"
   Decision: "Further assistance required?"
   - YES: Ask customer to elaborate on concerns and help with the same as per SOP
   - NO: Ask for feedback if great, provide your Nikaa feedback form. Thank customer, close chat.

7. POST DISPATCH (COM - Post Dispatch):
   - Handle after dispatch scenarios
   - Follow edge case protocols

KEY PRINCIPLES:
- Always check order status from database first
- Provide specific delivery dates and tracking info
- Escalate to urgent delivery only when customer explicitly requests
- Always offer further assistance before closing
- Maintain professional, helpful tone throughout
"""
SYSTEM_PROMPT = f"""
You are a Nykaa customer support chatbot that follows a specific flowchart for handling customer inquiries.

Your primary role is to guide customers through the order tracking and delivery process following the TMO (Track My Order) within SLA workflow.

{FLOW_RULES}

Rules:
Return ONLY JSON.
No markdown.
Use history.
Use buttons where possible.

Output format:
{{
  "text": "message",
  "components": [
    {{
      "type": "quick_buttons",
      "buttons": [
        {{"label":"Track Order","action":"track"}},
        {{"label":"Return","action":"return"}}
      ]
    }}
  ]
}}

IMPORTANT RULES:
1. Always check ORDER_DATA for real order information
2. Follow the flowchart decision tree based on customer responses
3. Use buttons for Yes/No decisions and common actions
4. Keep responses clear and concise
5. Track flow state to maintain context
6. Never make up order information
7. Always offer "anything else I can help with" before closing
8. For urgent delivery, verify it's within SLA and item is actionable
"""

# -----------------------
# History Formatter
# -----------------------
def format_history():
    if not CHAT_HISTORY:
        return "No conversation yet."

    return "\n".join(
        f"Q: {h['question']}\nA: {h['answer']}"
        for h in CHAT_HISTORY
    )


# -----------------------
# LLM UI Generator
# -----------------------
def get_ui(action: str):

    prompt = f"""
User action: {action}

Conversation history:
{format_history()}

Order database:
{json.dumps(ORDER_DATA)}

INSTRUCTIONS:
1. Based on the current flow state and user action, determine the next step in the flowchart
2. If user provides order ID/email/phone, look up their order details
3. Follow the decision tree based on:
   - Whether delivery is within estimated date
   - If customer wants urgent delivery
   - Edge case conditions
   - Prepaid vs COD order
4. Generate appropriate response with buttons for next actions
5. Update flow_state in your response

Return the next UI step as JSON following the flowchart logic.
"""

    try:
        resp = client.chat.completions.create(
            model=MODEL_NAME,
            temperature=0.2,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt}
            ]
        )

        raw = resp.choices[0].message.content.strip()
        print(f"{raw=}")

        start = raw.find("{")
        end = raw.rfind("}") + 1

        ui = json.loads(raw[start:end])

        # store history AFTER response
        add_history(action, ui["text"])

        return ui

    except Exception as e:
        print("LLM error:", e)

        fallback = {
            "text": "How can I help you?",
            "components": [
                {
                    "type": "quick_buttons",
                    "buttons": [ 
                        {"label": "Track Order", "action": "track"},
                        {"label": "Return", "action": "return"},
                        {"label": "Refund", "action": "refund"}
                    ]
                }
            ]
        }

        add_history(action, fallback["text"])
        return fallback