import React, { useState } from 'react';
import { MessageCircle, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import { buildWhatsAppUrl } from '../lib/format';

export default function ContactPage() {
  const { settings } = useStore();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'Model Availability / Order Help',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message.');
      setDone(true);
      setForm({ name: '', phone: '', email: '', subject: 'Model Availability / Order Help', message: '' });
    } catch (err) {
      setError(err?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageMeta title="Contact Us" description="Reach Orvexa Collectibles via WhatsApp, email, or our direct inquiry form." />

      <div className="shop-header">
        <div className="container">
          <span className="eyebrow blue">Get In Touch</span>
          <h1 className="section-title">Contact Orvexa Collectibles</h1>
          <p className="section-subtitle">
            Need condition photos, combined shipping quotes, or restock info? Reach out directly.
          </p>
        </div>
      </div>

      <div className="container cart-layout">
        <form onSubmit={handleSubmit} className="panel stack-md">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
            Send a Message
          </h2>

          {done && (
            <div className="alert alert-success">
              Thank you! Your message has been received. We will reply shortly via phone, email, or
              WhatsApp.
            </div>
          )}
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="cnt-name">Your Name *</label>
              <input
                id="cnt-name"
                className="input"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
              />
            </div>
            <div className="field">
              <label htmlFor="cnt-phone">Phone / WhatsApp</label>
              <input
                id="cnt-phone"
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 ..."
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="cnt-email">Email</label>
              <input
                id="cnt-email"
                className="input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </div>
            <div className="field">
              <label htmlFor="cnt-subject">Subject</label>
              <input
                id="cnt-subject"
                className="input"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="cnt-msg">Message *</label>
            <textarea
              id="cnt-msg"
              className="textarea"
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us which model you're looking for or your order ID..."
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Send size={15} />
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        <aside className="stack-md">
          <div className="panel stack-md">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
              Fastest Response: WhatsApp
            </h2>
            <p className="muted" style={{ fontSize: '0.9rem' }}>
              Chat directly for live stock confirmation, extra photos of carded models, and quick
              ordering.
            </p>
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hi ${settings.brandName}, I have a question about a die-cast model.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-full"
            >
              <MessageCircle size={17} />
              Chat on WhatsApp
            </a>
          </div>

          <div className="panel stack-sm" style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
            <div className="row-gap">
              <Phone size={16} color="var(--accent-orange)" />
              <span>{settings.supportPhone}</span>
            </div>
            <div className="row-gap">
              <Mail size={16} color="var(--accent-blue)" />
              <span>{settings.supportEmail}</span>
            </div>
            <div className="row-gap">
              <MapPin size={16} color="var(--accent-orange)" />
              <span>{settings.city}</span>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
