import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://xkjadaezbhbncgkaxpah.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_GF4l3JoYDHfyDXY0RC38VA_VuCNAybO";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const navActions = document.querySelector(".nav-actions");
if (!navActions) throw new Error("Não foi possível localizar a navegação do KUMPRALL.");

const authButton = document.createElement("button");
authButton.type = "button";
authButton.className = "btn btn-light";
authButton.id = "authButton";
authButton.textContent = "Entrar / Registar";
navActions.prepend(authButton);

const authDialog = document.createElement("dialog");
authDialog.id = "authDialog";
authDialog.style.cssText = "width:min(440px,calc(100% - 24px));border:1px solid #dcebe3;border-radius:18px;padding:0;box-shadow:0 25px 80px #0004";
authDialog.innerHTML = `
  <div style="padding:20px 23px;border-bottom:1px solid #e5ebe8;display:flex;align-items:center;justify-content:space-between">
    <h2 style="margin:0;font-size:21px;color:#183a2d">Aceder à KUMPRALL</h2>
    <button type="button" id="authClose" aria-label="Fechar" style="border:0;background:transparent;font-size:26px;color:#66736e;cursor:pointer">×</button>
  </div>
  <form id="authForm" style="padding:20px 23px 24px">
    <div style="margin-bottom:14px">
      <label for="authEmail" style="display:block;font-weight:700;font-size:13px;margin-bottom:6px">E-mail</label>
      <input id="authEmail" type="email" required autocomplete="email" placeholder="o-seu@email.com" style="width:100%;box-sizing:border-box;border:1px solid #dce5e0;border-radius:9px;padding:12px">
    </div>
    <div style="margin-bottom:12px">
      <label for="authPassword" style="display:block;font-weight:700;font-size:13px;margin-bottom:6px">Palavra-passe</label>
      <input id="authPassword" type="password" required minlength="6" autocomplete="current-password" placeholder="Mínimo de 6 caracteres" style="width:100%;box-sizing:border-box;border:1px solid #dce5e0;border-radius:9px;padding:12px">
    </div>
    <p id="authMessage" role="status" aria-live="polite" style="min-height:20px;color:#526c60;font-size:13px"></p>
    <button class="btn btn-primary" type="submit" style="width:100%">Entrar</button>
    <button class="btn btn-light" type="button" id="registerButton" style="width:100%;margin-top:9px">Criar conta</button>
    <button type="button" id="resetButton" style="width:100%;margin-top:12px;border:0;background:transparent;color:#057451;cursor:pointer">Esqueci-me da palavra-passe</button>
  </form>`;
document.body.append(authDialog);

const authForm = document.getElementById("authForm");
const emailInput = document.getElementById("authEmail");
const passwordInput = document.getElementById("authPassword");
const authMessage = document.getElementById("authMessage");

function showAuthMessage(message, isError = false) {
  authMessage.textContent = message;
  authMessage.style.color = isError ? "#b42318" : "#526c60";
}

function updateAuthButton(session) {
  authButton.textContent = session?.user ? "Sair" : "Entrar / Registar";
  authButton.setAttribute("aria-label", session?.user ? "Terminar sessão" : "Entrar ou criar conta");
}

authButton.addEventListener("click", async () => {
  const { data } = await supabase.auth.getSession();
  if (data.session?.user) {
    const { error } = await supabase.auth.signOut();
    if (error) showAuthMessage("Não foi possível terminar a sessão: " + error.message, true);
  } else {
    showAuthMessage("Entre na sua conta ou crie uma conta gratuita.");
    authDialog.showModal();
  }
});

document.getElementById("authClose").addEventListener("click", () => authDialog.close());

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const submit = authForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  showAuthMessage("A validar os seus dados…");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  submit.disabled = false;
  if (error) return showAuthMessage("Não foi possível entrar: " + error.message, true);
  showAuthMessage("Sessão iniciada com sucesso.");
  authDialog.close();
});

document.getElementById("registerButton").addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  if (!email) return showAuthMessage("Indique o seu e-mail para criar a conta.", true);
  if (password.length < 6) return showAuthMessage("A palavra-passe deve ter pelo menos 6 caracteres.", true);
  const button = document.getElementById("registerButton");
  button.disabled = true;
  showAuthMessage("A criar a sua conta…");
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin }
  });
  button.disabled = false;
  if (error) return showAuthMessage("Não foi possível criar a conta: " + error.message, true);
  if (data.session) {
    showAuthMessage("Conta criada e sessão iniciada com sucesso.");
    authDialog.close();
  } else {
    showAuthMessage("Conta criada. Consulte o seu e-mail para confirmar o registo.");
  }
});

document.getElementById("resetButton").addEventListener("click", async () => {
  const email = emailInput.value.trim();
  if (!email) return showAuthMessage("Indique primeiro o seu e-mail.", true);
  showAuthMessage("A enviar instruções de recuperação…");
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin
  });
  if (error) return showAuthMessage("Não foi possível enviar o e-mail: " + error.message, true);
  showAuthMessage("Se a conta existir, receberá um e-mail para redefinir a palavra-passe.");
});

// Exigir sessão iniciada antes de usar funcionalidades de conta.
let activeSession = null;
function openLoginFor(action) {
  showAuthMessage(action + " — entre na sua conta ou crie uma conta para continuar.");
  if (!authDialog.open) authDialog.showModal();
}
for (const [id, label] of [["favoritesBtn", "Para guardar favoritos"], ["openForm", "Para publicar um anúncio"]]) {
  const control = document.getElementById(id);
  if (control) control.addEventListener("click", (event) => {
    if (activeSession?.user) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openLoginFor(label);
  }, true);
}
supabase.auth.onAuthStateChange((_event, session) => {
  activeSession = session;
  updateAuthButton(session);
});
const initialSession = await supabase.auth.getSession();
activeSession = initialSession.data.session;
updateAuthButton(activeSession);
