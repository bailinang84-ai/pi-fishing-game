// Development-only Pi backend scaffold. Add a persistent database and rate limiting before production.
require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();
app.use(express.json({limit:'32kb'}));
app.use(express.static(path.join(__dirname,'public')));
const API='https://api.minepi.com/v2';
const KEY=process.env.PI_API_KEY;
const PORT=process.env.PORT||3000;
const approved=new Set(); // DEMO ONLY: replace with durable DB + idempotent payment records.

app.post('/api/auth/verify',async(req,res)=>{
  try{
    if(!KEY) return res.status(503).json({error:'Pi backend not configured'});
    const {accessToken}=req.body||{};
    if(!accessToken) return res.status(400).json({error:'Missing accessToken'});
    const r=await fetch(`${API}/me`,{headers:{Authorization:`Bearer ${accessToken}`}});
    const data=await r.json();
    if(!r.ok) return res.status(r.status).json({error:'Pi identity verification failed'});
    res.json({user:{uid:data.uid,username:data.username}});
  }catch(e){res.status(500).json({error:'Verification error'});}
});

app.post('/api/payments/approve',async(req,res)=>{
  try{
    if(!KEY) return res.status(503).json({error:'Pi backend not configured'});
    const {paymentId}=req.body||{};
    if(!paymentId) return res.status(400).json({error:'Missing paymentId'});
    const r=await fetch(`${API}/payments/${encodeURIComponent(paymentId)}/approve`,{method:'POST',headers:{Authorization:`Key ${KEY}`}});
    const data=await r.json();if(r.ok)approved.add(paymentId);
    res.status(r.status).json(data);
  }catch(e){res.status(500).json({error:'Approval error'});}
});

app.post('/api/payments/complete',async(req,res)=>{
  try{
    if(!KEY) return res.status(503).json({error:'Pi backend not configured'});
    const {paymentId,txid}=req.body||{};
    if(!paymentId||!txid) return res.status(400).json({error:'Missing paymentId or txid'});
    const r=await fetch(`${API}/payments/${encodeURIComponent(paymentId)}/complete`,{method:'POST',headers:{Authorization:`Key ${KEY}`,'Content-Type':'application/json'},body:JSON.stringify({txid})});
    const data=await r.json();
    if(r.ok){approved.delete(paymentId); /* TODO: grant item once after durable DB verifies payment + amount + memo + user */ }
    res.status(r.status).json(data);
  }catch(e){res.status(500).json({error:'Completion error'});}
});

app.get('/health',(_,res)=>res.json({ok:true,app:'Pi Fishing'}));
app.listen(PORT,()=>console.log(`Pi Fishing running at http://localhost:${PORT}`));
