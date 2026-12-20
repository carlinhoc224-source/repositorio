// Seleção de elementos DOM
const authBtn = document.getElementById('authBtn');
const loginBox = document.getElementById('loginBox');
const overlay = document.getElementById('overlay');
const closeLogin = document.getElementById('closeLogin');
const authForm = document.getElementById('authForm');
const userEmail = document.getElementById('userEmail');
const userPassword = document.getElementById('userPassword')
// Estado do Utilizador (false = Desconectado, true = Conectado)
let isLoggedIn = false
// Função para Abrir a janela de Login
function openModal() {
    loginBox.style.display = 'block';
    overlay.style.display = 'block';
}
 // Função para Fechar a janela de Login
function closeModal() {loginBox.style.display = 'none';overlay.style.display = 'none';authForm.reset();}

function login(){
    openModal();
}
    // Evento do botão principal (Logares / Sair)
    authBtn.addEventListener('click', () => {if (!isLoggedIn) {openModal();} else {
    // Função de Saída (Logout)
    isLoggedIn = false;authBtn.innerText = 'Entrar';alert('Sessão encerrada com sucesso!');}});

    // Fechar nos botões de fechar
    closeLogin.addEventListener('click', closeModal);overlay.addEventListener('click', closeModal);
    // Função de Entrada (Login) via Submissão de Formulário
    authForm.addEventListener('submit', (e) => {e.preventDefault(); 
    // Impede o recarregamento de página
        
    const emailValue = userEmail.value.trim();
    const passwordValue = userPassword.value;
    // Validação simples (Pode alterar para credenciais específicas se quiser)
    if (emailValue !== "" && passwordValue.length >= 4) {isLoggedIn = true;
    // Altera o estado do botão principal para Saída
    authBtn.innerText = 'Sair';authBtn.style.color = '#ff7675'; 
    // Cor avermelhada para o Logout
        alert(`Autenticação solicitada para: ${emailValue}`)
        alert('Bem-vindo, a LiviBing! Login efetuado.');closeModal();
    } else {
        alert('Por favor, introduza dados válidos (Palavra-passe mínimo 4 caracteres).');}});
function Menssagem(){
    var btn = document.getElementById('Menssagem')
    btn.innerText = 'Olá tudo bem eu so o carlos um programador web que esta a comessar a sua carreira de desenvolver de site'
}
function mostraSenha(){
    var senha = document.getElementById('userPassword')
    senha.type = (senha.type == 'password') ? "text" : "password"
}