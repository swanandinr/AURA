
from flask import Flask, render_template, request, jsonify
from aura import chat_with_aura

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    user_message = data.get("message", "").strip()

    if not user_message:
        return jsonify({"error": "Please enter a message."}), 400

    try:
        reply = chat_with_aura(user_message)
        return jsonify({"reply": reply})

    except RuntimeError as error:
        app.logger.error("AURA error: %s", error)
        return jsonify({"error": str(error)}), 503


if __name__ == "__main__":
    app.run(debug=True)
