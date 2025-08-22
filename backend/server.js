import express from 'express';
import { Pool } from 'pg';
import nodemailer from 'nodemailer';
import cors from 'cors';
import { config } from 'dotenv';

config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

// Waiting List Endpoint
app.post('/api/waitlist', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  try {
    await pool.query('INSERT INTO waitlist (email) VALUES ($1) ON CONFLICT DO NOTHING', [email]);
    res.status(201).json({ message: 'Added to waitlist' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Contact Form Endpoint
app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'All fields required' });
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER, // use your Gmail account here
      to: process.env.EMAIL_USER,
      subject: `Contact Query from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nMessage: ${message}`
    });
    res.status(200).json({ message: 'Message sent' });
  } catch (err) {
    console.error("Email error:", err); // log the error to debug
    res.status(500).json({ error: 'Failed to send message' });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('Server running'));