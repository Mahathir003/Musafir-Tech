import { env } from '../config/env.js';
import { formatBDT } from './seedData.js';

export async function generateChatReply(params: {
  message: string;
  services: any[];
  portfolio: any[];
  team: any[];
  settings: any;
}) {
  const { message, services, portfolio, team, settings } = params;
  const q = message.toLowerCase();

  let recommendedServices: any[] = [];
  let quickActions = [
    { label: 'View Services', target: '/services' },
    { label: 'Contact Team', target: '/contact' },
  ];

  if (/(price|cost|budget|1000|bdt|taka|package|rate)/.test(q)) {
    recommendedServices = services.slice(0, 3);
  } else if (/(ecommerce|shop|store|sell|cart|product)/.test(q)) {
    recommendedServices = services.filter((s) => ['business-website', 'custom-website'].includes(s.slug || s.id));
  } else if (/(ai|chatbot|bot|gemini)/.test(q)) {
    recommendedServices = services.filter((s) => ['custom-website', 'business-website'].includes(s.slug || s.id));
  } else if (/(portfolio|work|greenloop|studio|salon|project)/.test(q)) {
    quickActions = [
      { label: 'Explore Portfolio', target: '/portfolio' },
      { label: 'Start a Project', target: '/contact' },
    ];
  }

  // Use live Gemini API when GEMINI_API_KEY is configured in server environment
  if (env.GEMINI_API_KEY) {
    try {
      const catalogSummary = services
        .map((s) => {
          if (s.customQuote || (!s.price && !s.priceMax)) {
            return `- ${s.title} (${s.category}): Custom Quotation — ${s.summary}`;
          }
          const max = s.priceMax && s.priceMax > s.price ? s.priceMax : s.price;
          const usdText = max > s.price ? `$${s.price}–$${max}` : `$${s.price}`;
          const bdtText = max > s.price ? `${formatBDT(s.price)}–${formatBDT(max)}` : formatBDT(s.price);
          return `- ${s.title} (${s.category}): Starting at ${usdText} (≈ ${bdtText} BDT), delivery ${s.deliveryDays}`;
        })
        .join('\n');
      const portfolioSummary = portfolio
        .map((p) => `- ${p.title} (${p.category}): ${p.summary} | Live: ${p.liveUrl}`)
        .join('\n');
      const teamSummary = team.map((m) => `- ${m.name} (${m.role})`).join('\n');

      const systemPrompt = [
        'You are Musafir AI, the concise, warm, classy website advisor for Musafir Tech (full-stack web studio).',
        `Contact Email: ${settings.contactEmail || 'musaafir.tech@gmail.com'} | WhatsApp: ${settings.whatsappNumber || '+880 1779-326282'}`,
        'Payment policy: Cash on Delivery / Invoice ONLY (zero online card payment required). Prices shown in both USD and BDT (1 USD = ৳120).',
        'Accounts & login: Customers do NOT need to create an account or log in to browse packages, use the cart, or send inquiries. Only Musafir Tech staff/admins sign in via the Admin Portal link in the footer (never reveal or guess passwords).',
        'Available Packages:\n' + catalogSummary,
        'Real Shipped Projects:\n' + portfolioSummary,
        'Team Members:\n' + teamSummary,
        'Keep answers concise (max 120 words), accurate, helpful, and guide users toward adding a package to their cart or contacting Musafir Tech.',
      ].join('\n\n');

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`;
      const geminiRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: message }] }],
          generationConfig: { temperature: 0.65, maxOutputTokens: 512 },
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (geminiRes.ok) {
        const data: any = await geminiRes.json();
        const parts: any[] = data?.candidates?.[0]?.content?.parts || [];
        const aiText = parts
          .filter((p) => !p?.thought && typeof p?.text === 'string')
          .map((p) => p.text)
          .join('')
          .trim();
        if (aiText) {
          return {
            reply: aiText,
            recommendedServices,
            quickActions,
            poweredBy: 'gemini',
          };
        }
      } else {
        const errText = await geminiRes.text().catch(() => '');
        console.warn(`Gemini API error (${geminiRes.status}, model=${env.GEMINI_MODEL}):`, errText.slice(0, 300));
      }
    } catch (err: any) {
      console.warn('Gemini fallback to local advisor:', err?.message);
    }
  }

  // Graceful grounded local fallback when GEMINI_API_KEY is unset
  let reply = '';
  if (/(price|cost|budget|1000|bdt|taka|package|rate)/.test(q)) {
    reply =
      'Here are our 3 website packages (USD primary, BDT ≈ 1 USD = ৳120):\n\n' +
      services
        .map((s) => {
          if (s.customQuote || (!s.price && !s.priceMax)) return `• **${s.title}** — Custom Quotation`;
          const max = s.priceMax && s.priceMax > s.price ? s.priceMax : s.price;
          const usdText = max > s.price ? `$${s.price}–$${max}` : `$${s.price}`;
          const bdtText = max > s.price ? `${formatBDT(s.price)}–${formatBDT(max)}` : formatBDT(s.price);
          return `• **${s.title}** — Starting at ${usdText} (≈ ${bdtText}) · ${s.deliveryDays}`;
        })
        .join('\n');
  } else if (/(cod|cash|pay|payment|invoice|card)/.test(q)) {
    reply =
      'No online card payment is required today. We operate on **Cash on Delivery / Invoice Only** — add packages to your cart, submit your details, and settle in **BDT or USD** after reviewing your scope & invoice.';
  } else if (/(portfolio|work|greenloop|studio|salon|project)/.test(q)) {
    reply =
      'Explore our **3 real shipped builds** on the **Portfolio** page:\n\n• **GreenLoop** — Smart Recycling (7 screens + GitHub client/server)\n• **StudioSpace** — Film & Sound Stage Booking (7 screens)\n• **SalonBook** — Salon & Spa Booking (2 screens)\n\nClick any card to inspect screenshots and live links.';
  } else if (/(team|member|who|founder|contact|whatsapp|email)/.test(q)) {
    reply =
      `Reach **Musafir Tech** directly:\n\n• **Email:** ${settings.contactEmail || 'musaafir.tech@gmail.com'}\n• **WhatsApp:** ${settings.whatsappNumber || '+880 1779-326282'}\n\nVisit **About Us** to view our 4 builders and their personal portfolios.`;
  } else {
    recommendedServices = [services[1] || services[0]].filter(Boolean);
    reply =
      "Hello! I'm **Musafir AI**. Ask me about **USD & BDT pricing**, **Cash on Delivery / invoicing**, our **GreenLoop / StudioSpace / SalonBook** projects, or how to launch your website with **Musafir Tech**.";
  }

  return { reply, recommendedServices, quickActions, poweredBy: 'advisor' };
}
