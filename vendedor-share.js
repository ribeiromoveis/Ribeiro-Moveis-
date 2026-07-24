// ============================================================
// RIBEIRO MÓVEIS — MODO VENDEDOR (enviar fotos no WhatsApp)
// ============================================================
// Script COMPARTILHADO por todos os catálogos (armarios/, guarda-roupas/, ...).
// Só liga quando a URL tem "?v=1" (modo vendedor). O link público do
// cliente (bio do Instagram) NÃO tem esse parâmetro, então ele nunca vê
// o botão — continua sendo a vitrine pura de foto/cor/preço.
//
// O que faz no modo vendedor:
//   1. Coloca um botão "Enviar no WhatsApp" dentro do modal do móvel.
//   2. Quando a vendedora abre um móvel, já começa a BAIXAR as fotos por trás.
//   3. Ao tocar no botão, abre a tela de compartilhar do próprio celular
//      com AS FOTOS DE VERDADE + a mensagem (nome, cor e preço). A vendedora
//      escolhe o cliente no WhatsApp e envia — as fotos chegam como foto,
//      não como link.
//
// Depende de coisas que já existem no app.js de cada catálogo:
//   - window.currentProduto  (o móvel aberto no modal)
//   - window.formatarPreco   (formata o preço em R$)
//   - #produtoModal / .modal-info  (o modal e onde o botão entra)
// ============================================================
(function () {
  'use strict';

  // Só age no modo vendedor (?v=1). Fora disso, não faz absolutamente nada.
  var MODO_VENDEDOR = new URLSearchParams(location.search).get('v') === '1';
  if (!MODO_VENDEDOR) return;

  var btn = null;              // o botão de enviar
  var produtoAtivo = null;     // o móvel aberto agora
  var filesPromise = null;     // as fotos sendo baixadas (Promise<File[]>)
  var filesProntos = null;     // as fotos JÁ baixadas (File[]) — pro caminho rápido

  // ---- Estilo do botão (injetado aqui pra ficar autossuficiente) ----
  function injetarEstilo() {
    if (document.getElementById('vend-share-style')) return;
    var css = document.createElement('style');
    css.id = 'vend-share-style';
    css.textContent =
      '.btn-enviar-whats{display:flex;align-items:center;justify-content:center;gap:10px;' +
      'width:100%;margin-top:18px;padding:15px 18px;border:none;border-radius:12px;' +
      'background:#25D366;color:#fff;font-family:inherit;font-size:1.05rem;font-weight:700;' +
      'cursor:pointer;box-shadow:0 4px 14px rgba(37,211,102,.35);transition:filter .15s,transform .15s;}' +
      '.btn-enviar-whats:hover{filter:brightness(1.06);}' +
      '.btn-enviar-whats:active{transform:scale(.98);}' +
      '.btn-enviar-whats[disabled]{filter:grayscale(.3) brightness(.95);cursor:default;}' +
      '.btn-enviar-whats i{font-size:1.25rem;}' +
      '.vend-aviso{margin-top:10px;font-size:.82rem;color:#c0392b;text-align:center;display:none;}';
    document.head.appendChild(css);
  }

  // ---- Cria o botão dentro do modal (uma vez só) ----
  function garantirBotao() {
    if (btn) return;
    var info = document.querySelector('#produtoModal .modal-info');
    if (!info) return;

    btn = document.createElement('button');
    btn.className = 'btn-enviar-whats';
    btn.type = 'button';
    btn.innerHTML = '<i class="fab fa-whatsapp"></i> <span class="rotulo">Enviar no WhatsApp</span>';
    btn.addEventListener('click', aoClicarEnviar);

    var aviso = document.createElement('p');
    aviso.className = 'vend-aviso';
    aviso.id = 'vendAviso';

    info.appendChild(btn);
    info.appendChild(aviso);
  }

  function rotulo(txt) {
    if (btn) btn.querySelector('.rotulo').textContent = txt;
  }
  function mostrarAviso(txt) {
    var a = document.getElementById('vendAviso');
    if (a) { a.textContent = txt; a.style.display = txt ? 'block' : 'none'; }
  }
  function resetBotao() {
    if (!btn) return;
    btn.disabled = false;
    rotulo('Enviar no WhatsApp');
    mostrarAviso('');
  }

  // ---- Monta a mensagem: nome + cor + preço (só isso, a pedido) ----
  function montarMensagem(p) {
    var nome = (p && p.nome) ? p.nome : 'Móvel';
    var preco = 'R$ ' + (window.formatarPreco ? window.formatarPreco(p.preco) : (p.preco || ''));
    var cores = (p && Array.isArray(p.cores)) ? p.cores.filter(Boolean).join(', ') : '';

    var msg = '*' + nome + '*\n';
    if (cores) msg += 'Cor: ' + cores + '\n';
    msg += preco;
    return msg;
  }

  // Nome de arquivo amigável pras fotos
  function slug(txt) {
    return (txt || 'movel').toString().toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'movel';
  }

  // ---- Baixa TODAS as fotos do móvel e vira arquivos (File[]) ----
  // Feito quando o modal abre, pra que ao tocar em "Enviar" já esteja pronto.
  function prepararArquivos(p) {
    var urls = (p && Array.isArray(p.imagens)) ? p.imagens.filter(Boolean) : [];
    var base = slug(p && p.nome);

    return Promise.all(urls.map(function (url, i) {
      return fetch(url, { mode: 'cors' })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.blob();
        })
        .then(function (blob) {
          var tipo = blob.type || 'image/jpeg';
          var ext = (tipo.split('/')[1] || 'jpg').split('+')[0];
          return new File([blob], base + '-' + (i + 1) + '.' + ext, { type: tipo });
        });
    }));
  }

  // ---- Toque no botão: compartilha as fotos + mensagem ----
  // Chama o compartilhar do celular. IMPORTANTE: precisa ser chamado o mais
  // "colado" possível ao toque, senão o celular cancela sem avisar.
  function compartilhar(files, msg) {
    mostrarAviso('');
    var dados = (files && files.length) ? { files: files, text: msg } : { text: msg };
    var pr;
    try {
      pr = navigator.share(dados);
    } catch (e) {
      mostrarAviso('Não abriu o compartilhar: ' + (e && e.message ? e.message : e));
      return;
    }
    if (pr && pr.then) {
      pr.catch(function (err) {
        // Cancelar a tela de compartilhar é normal — não mostra erro.
        if (err && err.name === 'AbortError') return;
        mostrarAviso('Não enviou (' + (err ? err.name : '?') + '). Toque de novo, por favor.');
      });
    }
  }

  function aoClicarEnviar() {
    var p = produtoAtivo || window.currentProduto;
    if (!p) return;

    var msg = montarMensagem(p);
    mostrarAviso('');

    // Celular/navegador sem o recurso de compartilhar (ex.: navegador do
    // Instagram/Facebook). Avisa em vez de não fazer nada.
    if (!navigator.share) {
      mostrarAviso('Este navegador não tem o "compartilhar". Abra pelo Chrome (Android) ' +
                   'ou Safari (iPhone) — não pelo navegador do Instagram/Facebook.');
      return;
    }

    // CAMINHO RÁPIDO: as fotos já baixaram (pré-carregadas ao abrir o móvel).
    // Compartilha AGORA, no mesmo toque — é isso que faz a tela abrir de fato.
    if (filesProntos && filesProntos.length &&
        navigator.canShare && navigator.canShare({ files: filesProntos })) {
      compartilhar(filesProntos, msg);
      return;
    }

    // Ainda baixando: espera e compartilha quando terminar (pode falhar em
    // alguns iPhones por causa do tempo — por isso o pré-carregamento acima).
    btn.disabled = true;
    rotulo('Preparando fotos…');
    if (!filesPromise) filesPromise = prepararArquivos(p);

    filesPromise.then(function (files) {
      files = (files || []).filter(Boolean);
      filesProntos = files;
      resetBotao();

      if (files.length && navigator.canShare && navigator.canShare({ files: files })) {
        compartilhar(files, msg);
      } else {
        // Celular não deixou anexar as fotos: manda ao menos a mensagem.
        mostrarAviso('Não deu pra anexar as fotos neste celular — enviei a mensagem. ' +
                     'Atualize o WhatsApp e o Chrome/Safari.');
        compartilhar(null, msg);
      }
    }).catch(function (err) {
      console.warn('[Vendedor] Falha ao baixar as fotos:', err);
      resetBotao();
      mostrarAviso('Não consegui baixar as fotos (' +
                   (err && err.message ? err.message : err) + '). Confira a internet e tente de novo.');
    });
  }

  // ---- Quando um móvel abre no modal ----
  // Guarda o móvel (o app.js não expõe isso globalmente, então capturamos
  // aqui) e já começa a baixar as fotos por trás, pra que ao tocar em
  // "Enviar" elas já estejam prontas e o compartilhar abra no mesmo toque.
  function aoAbrirModal(produto) {
    garantirBotao();
    resetBotao();
    produtoAtivo = produto || null;
    filesProntos = null;
    filesPromise = produtoAtivo ? prepararArquivos(produtoAtivo) : null;
    if (filesPromise) {
      filesPromise
        .then(function (f) { filesProntos = (f || []).filter(Boolean); })
        .catch(function () {}); // silencia até o clique
    }
  }

  // Embrulha a openModal do catálogo pra saber QUAL móvel foi aberto.
  // (openModal é declarada como função no app.js, então dá pra embrulhar.)
  function ligarNaAbertura() {
    if (typeof window.openModal !== 'function') {
      console.warn('[Vendedor] openModal não encontrada — botão não vai funcionar.');
      return;
    }
    var original = window.openModal;
    window.openModal = function (produto, index) {
      var r = original.apply(this, arguments); // monta o modal primeiro
      try { aoAbrirModal(produto); } catch (e) { console.warn('[Vendedor]', e); }
      return r;
    };
  }

  function iniciar() {
    injetarEstilo();
    ligarNaAbertura();
    console.log('[Vendedor] Modo vendedor ligado — botão de enviar fotos ativo.');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
