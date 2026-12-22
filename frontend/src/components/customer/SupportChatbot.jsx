import React, { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { MessageCircle, X, Send, Phone, MapPin, LifeBuoy, Bot, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { supportService } from '../../services/supportService';
import { extractApiError } from '../../utils/formatters';

const INITIAL_CHIPS = [
  'Company address & helpline',
  'Where is my order?',
  'Refund & cancellation policy',
  'Payment failed help',
  'Create support ticket',
];

function renderFormattedText(text) {
  return String(text || '')
    .split('\n')
    .map((line, idx) => (
      <p key={idx} className={idx > 0 ? 'mt-1' : ''}>
        {line.split(/(\*\*.*?\*\*)/g).map((part, pIdx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={pIdx} className="font-bold">
              {part.slice(2, -2)}
            </strong>
          ) : (
            part
          )
        )}
      </p>
    ));
}

export default function SupportChatbot() {
  const { user } = useSelector((state) => state.auth);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    name: user?.full_name || '',
    email: user?.email || '',
    subject: '',
    message: '',
  });
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hi! I am the **CraveDash Support Assistant**. Ask me about your order, refunds, payment issues, or our company address & helpline.',
      quickReplies: INITIAL_CHIPS,
    },
  ]);

  const scrollRef = useRef(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, showTicketForm]);

  useEffect(() => {
    if (user) {
      setTicketForm((prev) => ({
        ...prev,
        name: prev.name || user.full_name || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const sendQuery = async (textToSend) => {
    const clean = textToSend.trim();
    if (!clean || sending) return;

    const userMsg = { id: Date.now(), sender: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    if (clean.toLowerCase() === 'create support ticket') {
      setShowTicketForm(true);
    }

    try {
      const res = await supportService.sendChatMessage(clean);
      const data = res.data || {};
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: data.reply || 'Thanks for reaching out! Call our helpline at +91 80 4567 8900.',
          quickReplies: Array.isArray(data.quick_replies) ? data.quick_replies : [],
          suggestTicket: Boolean(data.suggest_ticket),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: `Sorry, I could not reach the support server right now (${extractApiError(err, 'offline')}). You can still reach us at **+91 80 4567 8900** or **support@cravedash.in** (42, 100 Feet Road, Indiranagar, Bengaluru 560038).`,
          quickReplies: ['Company address & helpline'],
          suggestTicket: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery(input);
  };

  const handleTicketSubmit = async (e) => {
    e.preventDefault();
    if (!ticketForm.email || !ticketForm.subject || !ticketForm.message) {
      toast.error('Please fill in email, subject, and issue details.');
      return;
    }
    setSubmittingTicket(true);
    try {
      await supportService.createSupportTicket(ticketForm);
      toast.success('Support ticket created! Our team will contact you shortly.');
      setShowTicketForm(false);
      setTicketForm((p) => ({ ...p, subject: '', message: '' }));
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          sender: 'bot',
          text: 'Your support ticket has been logged with our Admin Support Desk. For urgent help, call **+91 80 4567 8900**.',
          quickReplies: INITIAL_CHIPS,
        },
      ]);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to submit support ticket.'));
    } finally {
      setSubmittingTicket(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-[calc(100vw-2.5rem)] sm:w-96 bg-white rounded-3xl shadow-2xl border border-zinc-200 overflow-hidden flex flex-col max-h-[82vh]">
          {/* Header with Company Helpline */}
          <div className="bg-zinc-900 text-white px-5 py-4 flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-500 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold font-display leading-tight">CraveDash Support Bot</h3>
                  <p className="text-[11px] text-emerald-400 font-semibold">Online • 24/7 Customer Help</p>
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] text-zinc-300">
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3 w-3 text-orange-400" /> +91 80 4567 8900
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-orange-400" /> Indiranagar, Bengaluru
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
              aria-label="Close support chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 min-h-[260px]">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-orange-500 text-white rounded-br-xs'
                      : 'bg-white text-zinc-800 border border-zinc-200 rounded-bl-xs'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1 opacity-75 text-[10px] font-bold uppercase">
                    {msg.sender === 'user' ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3 text-orange-500" />}
                    {msg.sender === 'user' ? 'You' : 'Assistant'}
                  </div>
                  {renderFormattedText(msg.text)}
                </div>

                {msg.sender === 'bot' && msg.quickReplies?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.quickReplies.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => sendQuery(chip)}
                        className="px-2.5 py-1 rounded-full bg-white border border-orange-200 text-orange-700 hover:bg-orange-50 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}

                {msg.sender === 'bot' && msg.suggestTicket && !showTicketForm && (
                  <button
                    type="button"
                    onClick={() => setShowTicketForm(true)}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-zinc-700 hover:text-orange-600 underline cursor-pointer"
                  >
                    <LifeBuoy className="h-3.5 w-3.5" /> Raise Support Ticket
                  </button>
                )}
              </div>
            ))}

            {sending && (
              <div className="text-xs text-zinc-400 italic px-2">Assistant is typing...</div>
            )}

            {showTicketForm && (
              <form onSubmit={handleTicketSubmit} className="bg-white rounded-2xl border border-zinc-200 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-zinc-900">Create Support Ticket</p>
                  <button
                    type="button"
                    onClick={() => setShowTicketForm(false)}
                    className="text-xs text-zinc-400 hover:text-zinc-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={ticketForm.name}
                  onChange={(e) => setTicketForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-1.5 text-xs focus:outline-none focus:border-orange-500"
                />
                <input
                  type="email"
                  placeholder="Email Address *"
                  required
                  value={ticketForm.email}
                  onChange={(e) => setTicketForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-1.5 text-xs focus:outline-none focus:border-orange-500"
                />
                <input
                  type="text"
                  placeholder="Subject / Order # *"
                  required
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm((p) => ({ ...p, subject: e.target.value }))}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-1.5 text-xs focus:outline-none focus:border-orange-500"
                />
                <textarea
                  rows={2}
                  placeholder="Describe your issue *"
                  required
                  value={ticketForm.message}
                  onChange={(e) => setTicketForm((p) => ({ ...p, message: e.target.value }))}
                  className="w-full rounded-xl border border-zinc-200 px-3 py-1.5 text-xs focus:outline-none focus:border-orange-500"
                />
                <button
                  type="submit"
                  disabled={submittingTicket}
                  className="w-full py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {submittingTicket ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </form>
            )}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-zinc-200 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about orders, refunds, helpline..."
              className="flex-1 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="p-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white disabled:opacity-50 cursor-pointer"
              aria-label="Send chat message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-xl shadow-orange-500/30 font-bold text-sm transition-transform hover:scale-105 cursor-pointer"
          aria-label="Open customer support chat"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline">Need Help?</span>
        </button>
      )}
    </div>
  );
}
