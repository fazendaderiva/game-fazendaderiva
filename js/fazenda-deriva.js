// Planta do Mapa 10x10 (100 blocos):
// 0 = Grama | 1 = Terra | 2 = Cama | 3 = Loja | 4 = Estrada
const plantaMapa = [
    2, 4, 0, 0, 0, 0, 0, 0, 4, 3,
    0, 4, 0, 0, 0, 0, 0, 0, 4, 0,
    0, 4, 4, 4, 4, 4, 4, 4, 4, 0,
    0, 0, 0, 0, 4, 0, 0, 0, 0, 0,
    0, 1, 1, 1, 4, 1, 1, 1, 0, 0,
    0, 1, 1, 1, 4, 1, 1, 1, 0, 0,
    0, 1, 1, 1, 4, 1, 1, 1, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0
];

// Configuração das culturas
const CULTURAS = {
    milho:   { nome: "Milho",   dias: 1, venda: 12, iconePronto: "🌽" },
    tomate:  { nome: "Tomate",  dias: 2, venda: 30, iconePronto: "🍅" },
    abobora: { nome: "Abóbora", dias: 3, venda: 65, iconePronto: "🎃" }
};

let estado = {
    dia: 1,
    energia: 100,
    dinheiro: 20,
    sementeAtual: "milho",
    inventario: { milho: 2, tomate: 0, abobora: 0 },
    posX: 0,
    posY: 0,
    // Cada espaço guarda null ou { tipo: 'milho', dias: 0, regada: false }
    plantacoes: Array(100).fill(null)
};

let bloqueado = false; // Impede andar enquanto dorme ou está na loja
const mapaElemento = document.getElementById("mapa");
const jogador = document.getElementById("jogador");
let quadrados = [];

function criarMapa() {
    plantaMapa.forEach((tipo) => {
        const div = document.createElement("div");
        div.classList.add("quadrado");

        if (tipo === 1) div.classList.add("terra");
        if (tipo === 2) { div.classList.add("cama"); div.innerText = "🛏️"; }
        if (tipo === 3) { div.classList.add("loja"); div.innerText = "🏪"; }
        if (tipo === 4) div.classList.add("caminho");

        mapaElemento.appendChild(div);
        quadrados.push(div);
    });
}

function salvarJogo() {
    localStorage.setItem("meuStardewSaveV2", JSON.stringify(estado));
}

function carregarJogo() {
    const save = localStorage.getItem("meuStardewSaveV2");
    if (save) {
        estado = JSON.parse(save);
    }
    atualizarTela();
}

function resetarJogo() {
    if (confirm("Tem certeza que deseja apagar seu progresso e começar do zero?")) {
        localStorage.removeItem("meuStardewSaveV2");
        location.reload();
    }
}

function selecionarSemente(tipo) {
    estado.sementeAtual = tipo;
    atualizarTela();
}

function atualizarTela() {
    document.getElementById("dia").innerText = estado.dia;
    document.getElementById("energia").innerText = estado.energia;
    document.getElementById("dinheiro").innerText = estado.dinheiro;
    document.getElementById("dinheiro-loja").innerText = estado.dinheiro;

    document.getElementById("qtd-milho").innerText = estado.inventario.milho;
    document.getElementById("qtd-tomate").innerText = estado.inventario.tomate;
    document.getElementById("qtd-abobora").innerText = estado.inventario.abobora;

    // Atualiza destaque da semente selecionada
    ["milho", "tomate", "abobora"].forEach(tipo => {
        const slot = document.getElementById("slot-" + tipo);
        slot.classList.toggle("ativo", estado.sementeAtual === tipo);
    });

    jogador.style.top = estado.posY + "px";
    jogador.style.left = estado.posX + "px";

    // Atualiza visual das plantações e terra molhada
    estado.plantacoes.forEach((planta, index) => {
        if (plantaMapa[index] === 1) {
            const quad = quadrados[index];
            if (!planta) {
                quad.innerText = "";
                quad.classList.remove("molhada");
            } else {
                quad.classList.toggle("molhada", planta.regada);
                const info = CULTURAS[planta.tipo];
                
                if (planta.dias >= info.dias) {
                    quad.innerText = info.iconePronto; // Pronta para colher
                } else if (planta.dias > 0) {
                    quad.innerText = "🌿"; // Broto crescendo
                } else {
                    quad.innerText = "🌱"; // Recém-plantada
                }
            }
        }
    });
}

// Controles de Teclado
document.addEventListener("keydown", function(evento) {
    const tecla = evento.key.toLowerCase();

    // Fecha loja com ESC
    if (tecla === "escape" && document.getElementById("modal-loja").style.display === "flex") {
        fecharLoja();
        return;
    }

    if (bloqueado) return;

    // Atalhos 1, 2, 3 para trocar semente
    if (tecla === "1") { selecionarSemente("milho"); return; }
    if (tecla === "2") { selecionarSemente("tomate"); return; }
    if (tecla === "3") { selecionarSemente("abobora"); return; }

    let moveu = false;
    if ((tecla === "arrowup" || tecla === "w") && estado.posY > 0) {
        estado.posY -= 50; moveu = true;
    } else if ((tecla === "arrowdown" || tecla === "s") && estado.posY < 450) {
        estado.posY += 50; moveu = true;
    } else if ((tecla === "arrowleft" || tecla === "a") && estado.posX > 0) {
        estado.posX -= 50; moveu = true;
    } else if ((tecla === "arrowright" || tecla === "d") && estado.posX < 450) {
        estado.posX += 50; moveu = true;
    } else if (tecla === " ") {
        evento.preventDefault();
        interagir();
    }

    if (moveu) {
        atualizarTela();
        salvarJogo();
    }
});

function interagir() {
    let coluna = estado.posX / 50;
    let linha = estado.posY / 50;
    let indice = (linha * 10) + coluna;
    let tipoChao = plantaMapa[indice];

    // Cama
    if (tipoChao === 2) {
        dormir();
        return;
    }

    // Loja
    if (tipoChao === 3) {
        abrirLoja();
        return;
    }

    // Terra
    if (tipoChao === 1) {
        let planta = estado.plantacoes[indice];

        // 1. Terra vazia -> PLANTAR
        if (!planta) {
            if (estado.energia < 10) {
                avisar("😴 Sem energia para plantar (precisa de 10%)!");
                return;
            }
            const semente = estado.sementeAtual;
            if (estado.inventario[semente] > 0) {
                estado.inventario[semente] -= 1;
                estado.energia -= 10;
                estado.plantacoes[indice] = { tipo: semente, dias: 0, regada: false };
                avisar(`🌱 Plantou ${CULTURAS[semente].nome}! Aperte Espaço novamente para regar.`);
                atualizarTela();
                salvarJogo();
            } else {
                avisar(`Sem sementes de ${CULTURAS[semente].nome}! Compre na Loja 🏪.`);
            }
            return;
        }

        const info = CULTURAS[planta.tipo];

        // 2. Planta pronta -> COLHER
        if (planta.dias >= info.dias) {
            if (estado.energia < 10) {
                avisar("😴 Sem energia para colher (precisa de 10%)!");
                return;
            }
            estado.energia -= 10;
            estado.dinheiro += info.venda;
            estado.plantacoes[indice] = null;
            avisar(`${info.iconePronto} Colheu ${info.nome} e ganhou R$ ${info.venda}!`);
            atualizarTela();
            salvarJogo();
            return;
        }

        // 3. Planta crescendo e seca -> REGAR
        if (!planta.regada) {
            if (estado.energia < 5) {
                avisar("😴 Sem energia para regar (precisa de 5%)!");
                return;
            }
            estado.energia -= 5;
            planta.regada = true;
            avisar("💧 Planta regada! Ela vai crescer quando você dormir.");
            atualizarTela();
            salvarJogo();
        } else {
            avisar("💧 Esta planta já está regada hoje!");
        }
    } else {
        avisar("Nada para interagir aqui.");
    }
}

// Lógica da Loja
function abrirLoja() {
    bloqueado = true;
    document.getElementById("modal-loja").style.display = "flex";
    atualizarTela();
}

function fecharLoja() {
    bloqueado = false;
    document.getElementById("modal-loja").style.display = "none";
}

function comprarItem(item, preco) {
    if (estado.dinheiro < preco) {
        alert("Dinheiro insuficiente!");
        return;
    }

    if (item === "tonico") {
        if (estado.energia >= 100) {
            alert("Sua energia já está cheia!");
            return;
        }
        estado.dinheiro -= preco;
        estado.energia = Math.min(100, estado.energia + 50);
        avisar("⚡ Você bebeu um Tônico e recuperou +50% de energia!");
    } else {
        estado.dinheiro -= preco;
        estado.inventario[item] += 1;
        selecionarSemente(item);
        avisar(`🏪 Comprou 1 semente de ${CULTURAS[item].nome}!`);
    }

    atualizarTela();
    salvarJogo();
}

// Dormir + Crescimento + Evento de Praga
function dormir() {
    bloqueado = true;
    let telaSono = document.getElementById("tela-sono");
    telaSono.innerText = "💤 Dormindo... Salvando jogo...";
    telaSono.style.opacity = "1";

    setTimeout(() => {
        estado.dia += 1;
        estado.energia = 100;

        // 1. Cresce apenas o que foi regado
        let indicesPlantados = [];
        for (let i = 0; i < estado.plantacoes.length; i++) {
            let p = estado.plantacoes[i];
            if (p) {
                if (p.regada) {
                    p.dias += 1;
                    p.regada = false; // Seca para o próximo dia
                }
                indicesPlantados.push(i);
            }
        }

        // 2. Evento aleatório de Praga (30% de chance se houver plantações)
        let mensagemFinal = "☀️ Bom dia! As plantas regadas cresceram.";
        if (indicesPlantados.length > 0 && Math.random() < 0.30) {
            // Destrói entre 1 e 3 plantações (limitado ao total existente)
            let qtdDestruida = Math.min(indicesPlantados.length, Math.floor(Math.random() * 3) + 1);
            
            // Embaralha e destrói
            indicesPlantados.sort(() => Math.random() - 0.5);
            for (let j = 0; j < qtdDestruida; j++) {
                estado.plantacoes[indicesPlantados[j]] = null;
            }

            telaSono.innerText = `🐛 ALERTA DE PRAGA! ${qtdDestruida} plantação(ões) foram devoradas durante a noite!`;
            mensagemFinal = `🐛 Pragas atacaram à noite e destruíram ${qtdDestruida} plantação(ões)!`;
        }
atualizarTela();
salvarJogo();
// Dá um tempinho extra se houve praga para o jogador ler o aviso na tela preta
setTimeout(() => {
telaSono.style.opacity = "0";
avisar(mensagemFinal);
bloqueado = false;
}, mensagemFinal.includes("🐛") ? 1800 : 400);
}, 1000);
}
function avisar(texto) {
document.getElementById("aviso").innerText = texto;
}
criarMapa();
carregarJogo();