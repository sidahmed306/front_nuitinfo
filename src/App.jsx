import { useEffect, useState } from "react";
import "./App.css";

const API_URL = import.meta.env.PROD
  ? "https://back-testnuitinfo.onrender.com/api/tasks"
  : "http://localhost:8080/api/tasks";
const COLORS = ["#FFE066", "#FF9AA2", "#B5EAD7", "#C7CEEA", "#FFDAC1", "#A0E7E5"];

function App() {
  const [messages, setMessages] = useState([]);
  const [name, setName] = useState(localStorage.getItem("name") || "");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  // Charger les messages
  const loadMessages = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      // Épinglés d'abord, puis les plus récents
      data.sort((a, b) => (b.done - a.done) || (b.id - a.id));
      setMessages(data);
      setError("");
    } catch {
      setError("😵 Le serveur ne répond pas… réessaie dans un instant !");
    }
  };

  // Au chargement + toutes les 5 secondes
  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, []);

  // Envoyer un message
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    setSending(true);
    localStorage.setItem("name", name);

    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: name.trim(), description: text.trim(), done: false }),
    });

    setText("");
    setSending(false);
    loadMessages();
  };

  // Épingler / désépingler
  const togglePin = async (msg) => {
    await fetch(`${API_URL}/${msg.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...msg, done: !msg.done }),
    });
    loadMessages();
  };

  // Supprimer
  const deleteMessage = async (id) => {
    if (!confirm("Supprimer ce message ?")) return;
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    loadMessages();
  };

  // Afficher l'heure du message
  const formatTime = (date) =>
    date
      ? new Date(date).toLocaleString("fr-FR", {
          day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
        })
      : "";

  return (
    <div className="page">
      <header>
        <h1>💬 Le Mur</h1>
        <p className="subtitle">Laisse un message, il apparaîtra pour tout le monde en direct ✨</p>
        <span className="counter">{messages.length} message{messages.length > 1 ? "s" : ""}</span>
      </header>

      <form onSubmit={handleSubmit} className="composer">
        <input
          type="text"
          placeholder="Ton prénom"
          value={name}
          maxLength={30}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <textarea
          placeholder="Écris ton message…"
          value={text}
          maxLength={280}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <div className="composer-footer">
          <span className="chars">{text.length}/280</span>
          <button type="submit" disabled={sending}>
            {sending ? "Envoi…" : "Publier 🚀"}
          </button>
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      {messages.length === 0 && !error && (
        <p className="empty">Personne n'a encore écrit… sois le premier ! 👀</p>
      )}

      <div className="wall">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`card ${msg.done ? "pinned" : ""}`}
            style={{ background: COLORS[msg.id % COLORS.length] }}
          >
            <div className="card-header">
              <div className="avatar">{msg.title.charAt(0).toUpperCase()}</div>
              <div>
                <strong>{msg.title}</strong>
                <small>{formatTime(msg.createdAt)}</small>
              </div>
            </div>

            <p className="card-text">{msg.description}</p>

            <div className="card-actions">
              <button onClick={() => togglePin(msg)} title="Épingler">
                {msg.done ? "⭐" : "☆"}
              </button>
              <button onClick={() => deleteMessage(msg.id)} title="Supprimer">
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      <footer>Fait avec ❤️ · React + Spring Boot + MySQL</footer>
    </div>
  );
}

export default App;