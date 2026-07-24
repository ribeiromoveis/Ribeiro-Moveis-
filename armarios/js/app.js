// ============================================
// RIBEIRO MÓVEIS - CATÁLOGO DE ARMÁRIOS (app.js)
// ============================================
// Vitrine simples: mostra SÓ os guarda-roupas (subcategoria = "Guarda-Roupa"),
// exibindo apenas FOTOS, CORES e PREÇO. Sem botões de contato.
// A conexão com o Supabase fica em supabase-config.js
// ============================================

let armarios = [];

// Modal do produto (foto + preço, medidas e cores)
let currentProduto = null;
let currentImageIndex = 0;

// ============================================
// BANCO DE DADOS DE CORES (movelaria)
// ============================================
const CORES_MOVELARIA = {
    // Madeiras
    'carvalho': '#654321', 'carvalho claro': '#D4B896', 'carvalho escuro': '#8B6914',
    'noce': '#8B5A2B', 'noce bronze': '#785635', 'noce milano': '#9A8260',
    'noce málaga': '#8B6914', 'malaga': '#8B6914', 'málaga': '#8B6914',
    'nogueira': '#5C4033', 'nogueira clara': '#8B7355', 'nogueira escura': '#3D2817',
    'imbuia': '#66300a', 'imbuia clara': '#A89F91', 'imbuia escura': '#6B5D4F',
    'freijo': '#A0522D', 'freijo claro': '#D4B896', 'freijo escuro': '#9A8260',
    'cinamomo': '#AB601B', 'cinamomo claro': '#E5D4B8', 'cinamomo escuro': '#B8956A',
    'cedro': '#A0522D', 'cedro claro': '#A0522D', 'cedro escuro': '#654321',
    'amendoa': '#D4A574', 'amêndoa': '#D4A574', 'amendoa off white': '#E8DCC4',
    'castanho': '#8B4513', 'castanho claro': '#A0522D', 'castanho escuro': '#654321',
    'tabaco': '#6B4423', 'tabaco claro': '#8B5A2B', 'tabaco escuro': '#4A2C17',
    'wengue': '#3D2817', 'wengué': '#3D2817',
    'chocolate': '#5D4037', 'chocolate claro': '#8D6E63', 'chocolate escuro': '#3E2723',
    'canela': '#9C6B4F', 'caramelo': '#C68E17', 'avelã': '#A89F91', 'avela': '#A89F91',
    'cerejeira': '#df7f26', 'rústico': '#8B7355', 'rustico': '#8B7355',
    'rústico claro': '#A89F91', 'rústico escuro': '#6B5344',

    // Cores sólidas
    'branco': '#FFFFFF', 'off white': '#f8f8e0', 'offwhite': '#f8f8e0', 'off-white': '#f8f8e0',
    'creme': '#FFFDD0', 'bege': '#F5F5DC', 'bege claro': '#F5F5DC', 'bege escuro': '#C2B280',
    'marfim': '#FFFFF0', 'cinza': '#808080', 'bali': '#D3D3D3', 'cinza escuro': '#696969',
    'cinza grafite': '#414141', 'grafite': '#414141', 'preto': '#000000', 'preto fosco': '#1C1C1C',
    'marrom': '#8B4513', 'marrom claro': '#A0522D', 'marrom escuro': '#654321', 'marrom café': '#6F4E37',

    // Cores vibrantes
    'vermelho': '#FF0000', 'vermelho cereja': '#DE3163', 'bordô': '#800020', 'bordo': '#800020',
    'vinho': '#722F37', 'vinho marsala': '#B57170', 'azul': '#0000FF', 'azul marinho': '#000080',
    'azul royal': '#4169E1', 'azul petróleo': '#004953', 'azul turquesa': '#40E0D0',
    'azul claro': '#87CEEB', 'azul escuro': '#00008B', 'verde': '#008000', 'verde musgo': '#6B8E23',
    'verde oliva': '#808000', 'verde militar': '#4B5320', 'verde claro': '#90EE90', 'verde escuro': '#006400',
    'amarelo': '#FFFF00', 'amarelo ouro': '#FFD700', 'dourado': '#D4AF37', 'rosa': '#FFC0CB',
    'rosa claro': '#FFB6C1', 'rosa escuro': '#E75480', 'roxo': '#800080', 'roxo claro': '#BA55D3',
    'lilás': '#C8A2C8', 'lilas': '#C8A2C8', 'laranja': '#FFA500', 'laranja claro': '#FFB347',
    'salmon': '#FA8072', 'salmão': '#FA8072', 'salmao': '#FA8072', 'coral': '#FF7F50',
    'pêssego': '#FFDAB9', 'pessego': '#FFDAB9', 'turquesa': '#40E0D0', 'tiffany': '#0ABAB5',
    'cobre': '#B87333', 'bronze': '#CD7F32', 'prata': '#C0C0C0', 'platina': '#E5E4E2',

    // Neutros
    'nature': '#AB601B', 'chumbo': '#3f3f3f', 'cru': '#F5DEB3', 'linho': '#FAF0E6',
    'areia': '#F4A460', 'terra': '#8B4513', 'concreto': '#959595', 'cimento': '#7F7F7F',
    'grafite escuro': '#2F2F2F', 'carbono': '#333333', 'titânio': '#878787', 'titanio': '#878787'
};

// ============================================
// CORES (com suporte a cores compostas / gradiente)
// ============================================
function getColorCode(cor) {
    if (!cor || typeof cor !== 'string') return { tipo: 'solido', cor: '#ddd' };

    const separadores = /[-/&|,]/;
    if (separadores.test(cor)) {
        const cores = cor.split(separadores).map(c => c.trim()).filter(c => c);
        if (cores.length >= 2) {
            return { tipo: 'gradiente', cores: cores.map(c => getSingleColorCode(c)) };
        }
    }
    return { tipo: 'solido', cor: getSingleColorCode(cor) };
}

function getSingleColorCode(cor) {
    let corNormalizada = cor.toLowerCase().trim();
    corNormalizada = corNormalizada.normalize('NFD').replace(/[̀-ͯ]/g, '');

    if (CORES_MOVELARIA[corNormalizada]) return CORES_MOVELARIA[corNormalizada];

    for (let [nome, hex] of Object.entries(CORES_MOVELARIA)) {
        if (corNormalizada.includes(nome) || nome.includes(corNormalizada)) return hex;
    }
    const palavras = corNormalizada.split(/\s+/);
    for (let palavra of palavras) {
        if (palavra.length > 2 && CORES_MOVELARIA[palavra]) return CORES_MOVELARIA[palavra];
    }
    return gerarCorDoNome(corNormalizada);
}

function gerarCorDoNome(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash % 360);
    const s = 25 + Math.abs((hash >> 8) % 35);
    const l = 60 + Math.abs((hash >> 16) % 25);
    return hslToHex(h, s, l);
}

function hslToHex(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
}

function getColorStyle(corObj) {
    if (corObj.tipo === 'gradiente') {
        const cores = corObj.cores;
        if (cores.length === 2) {
            return `background: linear-gradient(135deg, ${cores[0]} 50%, ${cores[1]} 50%);`;
        }
        return `background: linear-gradient(135deg, ${cores.join(', ')});`;
    }
    return `background-color: ${corObj.cor};`;
}

// ============================================
// INICIALIZAÇÃO
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('[Armários] 🚀 Iniciando catálogo de armários...');

    if (typeof sb === 'undefined' || !sb) {
        console.error('[Armários] ❌ Supabase não inicializado (supabase-config.js)');
        mostrarErro('Erro ao conectar com o banco de dados');
        return;
    }
    carregarArmarios();

    // Teclado no modal
    document.addEventListener('keydown', function(e) {
        if (!document.getElementById('produtoModal').classList.contains('active')) return;
        if (e.key === 'Escape') closeModal();
        if (e.key === 'ArrowLeft') changeImage(-1);
        if (e.key === 'ArrowRight') changeImage(1);
    });
});

// ============================================
// CARREGAR ARMÁRIOS
// ============================================
async function carregarArmarios() {
    const grid = document.getElementById('produtosGrid');
    if (grid) {
        grid.innerHTML = `
            <div class="estado-vazio">
                <div class="spinner"></div>
                <p>Carregando armários de cozinha...</p>
            </div>`;
    }

    const { data, error } = await sb
        .from('produtos')
        .select('*')
        .eq('subcategoria', 'Armário')
        .order('ordem', { ascending: true });

    if (error) {
        console.error('[Armários] ❌ Erro Supabase:', error);
        mostrarErro('Erro ao carregar os armários. Verifique sua conexão.');
        return;
    }

    armarios = (data || []).map(function(p) {
        return Object.assign({}, p, {
            ordem: (p.ordem !== undefined && p.ordem !== null) ? parseInt(p.ordem) : 999999
        });
    });
    armarios.sort((a, b) => a.ordem - b.ordem);

    console.log('[Armários] 📥 Armários carregados:', armarios.length);
    renderArmarios();
}

// ============================================
// RENDERIZAÇÃO
// ============================================
function renderArmarios() {
    const grid = document.getElementById('produtosGrid');
    if (!grid) return;

    if (armarios.length === 0) {
        grid.innerHTML = `
            <div class="estado-vazio">
                <i class="fas fa-box-open"></i>
                <h3>Nenhum armário de cozinha cadastrado</h3>
            </div>`;
        return;
    }

    grid.innerHTML = '';
    const fragment = document.createDocumentFragment();
    armarios.forEach(function(produto, idx) {
        fragment.appendChild(createCard(produto, idx));
    });
    grid.appendChild(fragment);
}

function createCard(produto, idx) {
    const card = document.createElement('div');
    card.className = 'produto-card';

    const imagens = (produto.imagens || []).filter(Boolean);
    const temVarias = imagens.length > 1;
    // Pré-carrega as fotos pra troca ser instantânea (sem esperar baixar na hora)
    if (temVarias) imagens.forEach(function(u) { const im = new Image(); im.src = u; });
    const svgPlaceholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='320'%3E%3Crect fill='%23f0ece6' width='400' height='320'/%3E%3Ctext fill='%23b0a89c' x='50%25' y='50%25' text-anchor='middle' font-family='sans-serif'%3ESem foto%3C/text%3E%3C/svg%3E";
    const primeira = imagens[0] || svgPlaceholder;

    // Bolinhas indicadoras (só se tiver mais de 1 foto)
    let dots = '';
    if (temVarias) {
        dots = '<div class="card-dots">' +
            imagens.map((_, i) => `<span class="card-dot ${i === 0 ? 'active' : ''}" data-i="${i}"></span>`).join('') +
            '</div>';
    }

    // Setas (só se tiver mais de 1 foto)
    let setas = '';
    if (temVarias) {
        setas = `
            <button class="card-nav prev" aria-label="Foto anterior"><i class="fas fa-chevron-left"></i></button>
            <button class="card-nav next" aria-label="Próxima foto"><i class="fas fa-chevron-right"></i></button>
            <span class="card-contador">1/${imagens.length}</span>`;
    }

    // Cores
    const coresArr = produto.cores || [];
    let coresHtml = '';
    if (coresArr.length > 0) {
        coresHtml = coresArr.map(function(cor) {
            const corObj = getColorCode(cor);
            const style = getColorStyle(corObj);
            return `<span class="cor-chip"><span class="cor-dot" style="${style}"></span>${cor}</span>`;
        }).join('');
    } else {
        coresHtml = '<span class="cor-sem">Cor sob consulta</span>';
    }

    card.innerHTML = `
        <div class="produto-image" data-idx="${idx}">
            <img class="card-img" src="${primeira}" alt="${produto.nome || 'Armário de Cozinha'}" loading="lazy" onerror="this.src='${svgPlaceholder}'">
            ${setas}
            ${dots}
        </div>
        <div class="produto-info">
            <h3>${produto.nome || 'Armário de Cozinha'}</h3>
            <p class="produto-price">R$ ${formatarPreco(produto.preco)}</p>
            <div class="produto-colors">${coresHtml}</div>
        </div>`;

    // ---- Carrossel interno do card ----
    let atual = 0;
    const imgEl = card.querySelector('.card-img');
    const contador = card.querySelector('.card-contador');
    const dotEls = card.querySelectorAll('.card-dot');

    function mostrar(i) {
        atual = (i + imagens.length) % imagens.length;
        imgEl.src = imagens[atual] || svgPlaceholder;
        if (contador) contador.textContent = `${atual + 1}/${imagens.length}`;
        dotEls.forEach((d, di) => d.classList.toggle('active', di === atual));
    }

    if (temVarias) {
        card.querySelector('.card-nav.prev').addEventListener('click', function(e) {
            e.stopPropagation(); mostrar(atual - 1);
        });
        card.querySelector('.card-nav.next').addEventListener('click', function(e) {
            e.stopPropagation(); mostrar(atual + 1);
        });
        dotEls.forEach(function(d) {
            d.addEventListener('click', function(e) {
                e.stopPropagation(); mostrar(parseInt(d.dataset.i));
            });
        });
    }

    // Clicar na foto abre o modal (foto + preço, medidas e cores).
    // As setas/bolinhas usam stopPropagation, então só trocam a foto.
    card.querySelector('.produto-image').addEventListener('click', function() {
        openModal(produto, atual);
    });

    return card;
}

// ============================================
// MODAL DO PRODUTO (mesmo visual do site)
// Mostra: foto, preço, medidas e cores.
// ============================================
function openModal(produto, index) {
    currentProduto = produto;
    currentImageIndex = index || 0;

    // Pré-carrega as fotos pra troca ser instantânea
    (produto.imagens || []).forEach(function(u) { if (u) { const im = new Image(); im.src = u; } });

    document.getElementById('modalTitle').textContent = produto.nome || 'Armário de Cozinha';
    document.getElementById('modalPrice').textContent = 'R$ ' + formatarPreco(produto.preco);

    // Medidas
    const dims = parseDimensoes(produto.dimensoes);
    document.getElementById('dimLargura').textContent = dims.largura || '-';
    document.getElementById('dimAltura').textContent = dims.altura || '-';
    document.getElementById('dimProfundidade').textContent = dims.profundidade || '-';
    // Esconde o bloco de dimensões se o produto não tiver nenhuma medida
    const blocoDim = document.getElementById('modalDimensoes');
    if (blocoDim) blocoDim.style.display = (dims.largura || dims.altura || dims.profundidade) ? '' : 'none';

    // Cores (só informativas)
    const coresContainer = document.getElementById('colorOptions');
    const cores = produto.cores || [];
    if (cores.length > 0) {
        coresContainer.innerHTML = cores.map(function(cor) {
            const corObj = getColorCode(cor);
            let style;
            if (corObj.tipo === 'gradiente') {
                style = getColorStyle(corObj);
            } else {
                style = 'background-color: ' + corObj.cor + '; color: ' + (isLightColor(corObj.cor) ? '#333' : '#fff') + ';';
            }
            return '<span class="color-option" style="' + style + '">' + cor + '</span>';
        }).join('');
    } else {
        coresContainer.innerHTML = '<span class="color-option">Cor sob consulta</span>';
    }

    updateGallery();
    document.getElementById('produtoModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    document.getElementById('produtoModal').classList.remove('active');
    document.body.style.overflow = '';
    currentProduto = null;
}

function updateGallery() {
    if (!currentProduto) return;
    const imagens = (currentProduto.imagens || []).filter(Boolean);
    const svgPlaceholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='320'%3E%3Crect fill='%23f0ece6' width='400' height='320'/%3E%3Ctext fill='%23b0a89c' x='50%25' y='50%25' text-anchor='middle' font-family='sans-serif'%3ESem foto%3C/text%3E%3C/svg%3E";
    document.getElementById('modalMainImage').src = imagens[currentImageIndex] || svgPlaceholder;

    // Esconde as setas quando só tem 1 foto
    const temVarias = imagens.length > 1;
    document.querySelectorAll('.gallery-nav').forEach(b => b.style.display = temVarias ? '' : 'none');

    // Miniaturas
    document.getElementById('galleryThumbs').innerHTML = imagens.map(function(img, idx) {
        return '<img src="' + img + '" class="' + (idx === currentImageIndex ? 'active' : '') + '" onclick="setImage(' + idx + ')" alt="Miniatura">';
    }).join('');
}

function changeImage(direction) {
    if (!currentProduto) return;
    const imagens = (currentProduto.imagens || []).filter(Boolean);
    if (imagens.length === 0) return;
    currentImageIndex = (currentImageIndex + direction + imagens.length) % imagens.length;
    updateGallery();
}

function setImage(index) {
    currentImageIndex = index;
    updateGallery();
}

function parseDimensoes(dimensoesStr) {
    const dims = { largura: '', altura: '', profundidade: '' };
    if (!dimensoesStr) return dims;
    const partes = dimensoesStr.split(' x ');
    if (partes.length >= 1) dims.largura = partes[0].trim();
    if (partes.length >= 2) dims.altura = partes[1].trim();
    if (partes.length >= 3) dims.profundidade = partes[2].trim();
    return dims;
}

function isLightColor(hexColor) {
    const hex = (hexColor || '#cccccc').replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const brightness = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return brightness > 155;
}

// Fechar modal ao clicar no fundo (fora do conteúdo)
document.getElementById('produtoModal').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
});

// ============================================
// UTILITÁRIOS
// ============================================
function formatarPreco(preco) {
    return Number(preco || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function mostrarErro(mensagem) {
    const grid = document.getElementById('produtosGrid');
    if (grid) {
        grid.innerHTML = `
            <div class="estado-vazio">
                <i class="fas fa-exclamation-triangle" style="color:#c0392b;"></i>
                <p>${mensagem || 'Erro ao carregar.'}</p>
                <button class="btn-recarregar" onclick="carregarArmarios()">
                    <i class="fas fa-sync"></i> Recarregar
                </button>
            </div>`;
    }
}

console.log('[Armários] ✅ app.js carregado');
