// --- CONFIGURAÇÃO DE PRÊMIOS ---
// EDIÇÃO RÁPIDA AQUI: Altere o nome, probabilidade e se dá massinha extra.
// A probabilidade deve somar 100 entre todos os itens.
const premiosConfig = [
    { nome: "10% OFF no Próximo", probabilidade: 20, massinha: false, cor: "#EC407A" }, // Rosa
    { nome: "Adesivo Quintal", probabilidade: 35, massinha: false, cor: "#1A237E" }, // Azul
    { nome: "GIRO EXTRA! 🔄", probabilidade: 10, massinha: false, cor: "#FB8C00", extraGiro: true }, // Laranja
    { nome: "Massinha (Avalie!)", probabilidade: 5, massinha: true, cor: "#FFEB3B" }, // Amarelo (Letra branca)
    { nome: "Tente Amanhã", probabilidade: 30, massinha: false, cor: "#BDBDBD" }  // Cinza
];

// --- FIM DA CONFIGURAÇÃO ---

const canvas = document.getElementById('roulette');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spin-btn');
const modal = document.getElementById('result-modal');
const closeModal = document.querySelector('.close');
const modalPrizeText = document.getElementById('modal-prize-text');
const googleSection = document.getElementById('google-review-section');

const size = canvas.width;
const center = size / 2;
let currentRotation = 0;
let isSpinning = false;
let isExtraGiro = false;

// Desenha a roleta baseada na configuração
function drawRoulette() {
    ctx.clearRect(0, 0, size, size);
    
    const numPremios = premiosConfig.length;
    const arc = (2 * Math.PI) / numPremios;

    premiosConfig.forEach((premio, i) => {
        const angle = i * arc;
        
        // Desenha a fatia
        ctx.beginPath();
        ctx.fillStyle = premio.cor;
        ctx.moveTo(center, center);
        ctx.arc(center, center, center - 10, angle, angle + arc);
        ctx.lineTo(center, center);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Texto da Fatia
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(angle + arc / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = (premio.cor === "#FFEB3B" || premio.cor === "#BDBDBD") ? "#000000" : "#FFFFFF"; // Contraste
        ctx.font = "bold 14px 'Comic Sans MS'";
        
        // Quebra o texto se for muito longo
        const words = premio.nome.split(' ');
        if(words.length > 2) {
             ctx.fillText(words[0] + ' ' + words[1], center - 25, -5);
             ctx.fillText(words[2], center - 25, 10);
        } else {
             ctx.fillText(premio.nome, center - 25, 5);
        }
        ctx.restore();
    });
}

// Lógica de sorteio ponderada por probabilidade
function sortearPremio() {
    let rand = Math.random() * 100;
    let acumulado = 0;
    
    for (let i = 0; i < premiosConfig.length; i++) {
        acumulado += premiosConfig[i].probabilidade;
        if (rand <= acumulado) {
            return i; // Retorna o índice do prêmio sorteado
        }
    }
    return premiosConfig.length - 1; // Fallback para o último item
}

// Animação de Giro
function rodar() {
    if (isSpinning) return;
    isSpinning = true;
    spinBtn.disabled = true;
    googleSection.classList.add('hidden'); // Esconde review anterior se houver

    const numPremios = premiosConfig.length;
    const arc = (2 * Math.PI) / numPremios;
    const premioSorteadoIndex = sortearPremio();
    
    // Calcula a rotação final para parar no centro da fatia sorteada
    // O ponteiro está no topo (3 * PI / 2)
    const stopAngle = (3 * Math.PI / 2) - (premioSorteadoIndex * arc) - (arc / 2);
    
    // Adiciona giros completos para efeito (entre 5 e 10 voltas)
    const extraRotations = (Math.floor(Math.random() * 5) + 5) * 2 * Math.PI;
    const totalRotation = stopAngle + extraRotations;

    // Animação usando CSS (mais simples para Mobile)
    canvas.style.transition = 'transform 5s cubic-bezier(0.1, 0.9, 0.1, 1)'; // Suave no final
    canvas.style.transform = `rotate(${totalRotation}rad)`;
    
    // Quando a animação termina
    setTimeout(() => {
        isSpinning = false;
        spinBtn.disabled = false;
        
        const premioValido = premiosConfig[premioSorteadoIndex].nome !== "Tente Amanhã";
        const premioGiroExtra = premiosConfig[premioSorteadoIndex].extraGiro;
        
        if (premioGiroExtra) {
            exibirGiroExtra();
        } else if (premioValido) {
            lancarConfetes();
            exibirResultado(premiosConfig[premioSorteadoIndex]);
        } else {
            // "Tente Amanhã"
            exibirResultado(premiosConfig[premioSorteadoIndex], "Que pena! 😢");
        }
        
        // Reseta a rotação no CSS sem animação para o próximo giro
        // Para que o cálculo do próximo ângulo funcione
        canvas.style.transition = 'none';
        currentRotation = totalRotation % (2 * Math.PI);
        canvas.style.transform = `rotate(${currentRotation}rad)`;

    }, 5000); // Mesmo tempo do CSS transition
}

// Efeito Visual de Confetes (Usando a API Canvas)
function lancarConfetes() {
    // Isso requer uma biblioteca externa minúscula ou um código canvas complexo.
    // Para manter rápido e custo zero, vamos usar uma animação CSS simples de confetes.
    const confettiContainer = document.getElementById('confetti-effect');
    confettiContainer.innerHTML = '';
    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = ['#EC407A', '#1A237E', '#FFEB3B'][Math.floor(Math.random() * 3)];
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        confettiContainer.appendChild(confetti);
    }
}

// Exibe Pop-up de Resultado Normal ou Massinha
function exibirResultado(premioItem, titulo = "PARABÉNS! 🎉") {
    document.getElementById('modal-title').innerText = titulo;
    modalPrizeText.innerText = premioItem.nome;
    
    if (premioItem.massinha) {
        googleSection.classList.remove('hidden');
    } else {
        googleSection.classList.add('hidden');
    }
    
    modal.classList.add('show');
}

// Exibe Pop-up de Giro Extra
function exibirGiroExtra() {
    document.getElementById('modal-title').innerText = "VAI DE NOVO!";
    modalPrizeText.innerText = "Você ganhou um GIRO EXTRA!";
    googleSection.classList.add('hidden');
    
    modal.classList.add('show');
    // Altera o botão do modal para fechar e girar novamente
}

// Eventos
spinBtn.addEventListener('click', rodar);
closeModal.addEventListener('click', () => modal.classList.remove('show'));
window.addEventListener('click', (event) => {
    if (event.target == modal) {
        modal.classList.remove('show');
    }
});

// Inicialização
drawRoulette();