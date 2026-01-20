const express = require("express");
const app = express();
app.use(express.json());

const ADMIN_PASS = "123456"; // đổi mật khẩu admin ở đây
const keys = {}; // { key: { exp, deviceId } }

// Tạo key
function genKey(){
  return "GACON-" + Math.random().toString(36).substr(2,8).toUpperCase();
}

/* ================= ADMIN WEB ================= */
app.get("/", (req,res)=>{
  res.send(`
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>ADMIN KEY</title>
<style>
body{background:#000;color:#0f0;font-family:monospace;padding:20px}
input,button{padding:8px;margin:5px;width:100%;background:#000;color:#0f0;border:1px solid #0f0}
.box{border:1px dashed #0f0;padding:10px;margin-top:10px}
</style>
</head>
<body>
<h2>🔐 ADMIN KEY PANEL</h2>

<input id="pass" placeholder="Admin password">
<button onclick="create()">➕ TẠO KEY</button>

<input id="del" placeholder="Key cần xóa">
<button onclick="delKey()">❌ XÓA KEY</button>

<div class="box" id="out"></div>

<script>
async function create(){
  let p=document.getElementById("pass").value;
  let r=await fetch("/admin/create?pass="+p);
  let t=await r.text();
  out.innerHTML=t;
}
async function delKey(){
  let p=document.getElementById("pass").value;
  let k=document.getElementById("del").value;
  let r=await fetch("/admin/delete?pass="+p+"&key="+k);
  let t=await r.text();
  out.innerHTML=t;
}
</script>
</body>
</html>
`);
});

/* ================= ADMIN API ================= */
app.get("/admin/create",(req,res)=>{
  if(req.query.pass!==ADMIN_PASS) return res.send("❌ Sai mật khẩu");
  const key = genKey();
  keys[key]={ exp: Date.now()+24*60*60*1000, deviceId:null };
  res.send("✅ KEY MỚI: <b>"+key+"</b>");
});

app.get("/admin/delete",(req,res)=>{
  if(req.query.pass!==ADMIN_PASS) return res.send("❌ Sai mật khẩu");
  delete keys[req.query.key];
  res.send("🗑 Đã xóa key");
});

/* ================= CHECK KEY ================= */
app.post("/check",(req,res)=>{
  const { key, deviceId } = req.body;
  const k = keys[key];
  if(!k) return res.json({ok:false,msg:"Key sai"});
  if(Date.now()>k.exp) return res.json({ok:false,msg:"Key hết hạn"});

  if(k.deviceId && k.deviceId!==deviceId)
    return res.json({ok:false,msg:"Key đã dùng máy khác"});

  if(!k.deviceId) k.deviceId=deviceId;

  res.json({ok:true});
});

/* ================= START ================= */
const PORT = process.env.PORT || 3000;
app.listen(PORT,()=>console.log("RUN",PORT));
