
import requests

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL = "llama3.2:3b"

messages = [
    {
        "role": "system",
        "content": (
            "You are AURA, a friendly personal AI assistant. "
            "Remember the conversation and use previous messages "
            "to answer naturally."
        )
    }
]


def chat_with_aura(user_message):
    messages.append({
        "role": "user",
        "content": user_message
    })

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL,
                "messages": messages,
                "stream": False
            },
            timeout=120
        )

        response.raise_for_status()
        data = response.json()
        aura_reply = data["message"]["content"]

        messages.append({
            "role": "assistant",
            "content": aura_reply
        })

        return aura_reply

    except requests.RequestException as error:
        # Remove the unanswered user message so history stays consistent.
        messages.pop()
        raise RuntimeError(
            "Could not connect to Ollama. Check that Ollama is running."
        ) from error
