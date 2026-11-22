import { useState, useEffect } from "react";
import { buscarMatchesComIA } from "./services/matchAI";

// Ofertas iniciais para o app já começar populado na apresentação
const OFERTAS_INICIAIS = [
  {
    id: "of-1",
    geradoraEmail: "padaria@sunshare.com",
    nome: "Padaria Sol Nascente",
    tipo: "Empresa",
    bairro: "Centro",
    excedenteKwh: 450,
    valorKwh: 0.45,
    doacao: false,
  },
  {
    id: "of-2",
    geradoraEmail: "maria@sunshare.com",
    nome: "Casa da Dona Maria",
    tipo: "Residência",
    bairro: "Centro",
    excedenteKwh: 180,
    valorKwh: 0,
    doacao: true,
  },
  {
    id: "of-3",
    geradoraEmail: "mercado@sunshare.com",
    nome: "Mercadinho Verde",
    tipo: "Empresa",
    bairro: "Parque 10",
    excedenteKwh: 600,
    valorKwh: 0.38,
    doacao: false,
  },
];

// Usuários de teste prontos para agilizar a apresentação
const USUARIOS_INICIAIS = [
  {
    nome: "Carlos (Demo)",
    email: "consumidor@sunshare.com",
    senha: "123",
    perfil: "consumidora",
    tipoPessoa: "Residência",
    bairro: "Centro",
    consumoMensalKwh: 200,
  },
  {
    nome: "Padaria Sol Nascente",
    email: "geradora@sunshare.com",
    senha: "123",
    perfil: "geradora",
    tipoPessoa: "Empresa",
    bairro: "Centro",
    consumoMensalKwh: 0,
  },
];

export default function App() {
  // Dados persistidos no navegador (localStorage)
  const [usuarios, setUsuarios] = useState(() => {
    const salvos = localStorage.getItem("sunshare_usuarios");
    return salvos ? JSON.parse(salvos) : USUARIOS_INICIAIS;
  });

  const [ofertas, setOfertas] = useState(() => {
    const salvas = localStorage.getItem("sunshare_ofertas");
    return salvas ? JSON.parse(salvas) : OFERTAS_INICIAIS;
  });

  const [solicitacoes, setSolicitacoes] = useState(() => {
    const salvas = localStorage.getItem("sunshare_solicitacoes");
    return salvas ? JSON.parse(salvas) : [];
  });

  const [usuarioLogado, setUsuarioLogado] = useState(null);

  // Estados da Tela de Login / Cadastro
  const [modoAuth, setModoAuth] = useState("login"); // 'login' | 'cadastro'
  const [perfilAuth, setPerfilAuth] = useState("consumidora"); // 'consumidora' | 'geradora'
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [nome, setNome] = useState("");
  const [tipoPessoa, setTipoPessoa] = useState("Residência");
  const [bairro, setBairro] = useState("Centro");
  const [consumoCadastro, setConsumoCadastro] = useState(200);
  const [erroAuth, setErroAuth] = useState("");

  // Estados da Tela da Geradora (Publicar Oferta)
  const [excedenteKwh, setExcedenteKwh] = useState(150);
  const [modalidade, setModalidade] = useState("venda"); // 'venda' | 'doacao'
  const [valorKwh, setValorKwh] = useState(0.42);
  const [bairroOferta, setBairroOferta] = useState("Centro");
  const [avisoOferta, setAvisoOferta] = useState("");

  // Estados da Tela da Consumidora (Match com IA)
  const [consumoBusca, setConsumoBusca] = useState(200);
  const [bairroBusca, setBairroBusca] = useState("Centro");
  const [prefereDoacao, setPrefereDoacao] = useState(true);
  const [matches, setMatches] = useState([]);
  const [carregandoMatch, setCarregandoMatch] = useState(false);
  const [usandoFallback, setUsandoFallback] = useState(false);

  // Sincroniza com localStorage sempre que mudar
  useEffect(() => {
    localStorage.setItem("sunshare_usuarios", JSON.stringify(usuarios));
  }, [usuarios]);

  useEffect(() => {
    localStorage.setItem("sunshare_ofertas", JSON.stringify(ofertas));
  }, [ofertas]);

  useEffect(() => {
    localStorage.setItem("sunshare_solicitacoes", JSON.stringify(solicitacoes));
  }, [solicitacoes]);

  // --- FUNÇÕES DE LOGIN E CADASTRO ---
  function handleLogin(e) {
    e.preventDefault();
    setErroAuth("");

    const encontrado = usuarios.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.senha === senha &&
        u.perfil === perfilAuth
    );

    if (!encontrado) {
      setErroAuth(
        `Conta não encontrada como ${perfilAuth}. Verifique o e-mail/senha ou faça o cadastro.`
      );
      return;
    }

    entrarNoSistema(encontrado);
  }

  function handleCadastro(e) {
    e.preventDefault();
    setErroAuth("");

    const jaExiste = usuarios.some(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.perfil === perfilAuth
    );

    if (jaExiste) {
      setErroAuth("Já existe um cadastro com esse e-mail nesse perfil.");
      return;
    }

    const novoUsuario = {
      nome,
      email,
      senha,
      perfil: perfilAuth,
      tipoPessoa,
      bairro,
      consumoMensalKwh: perfilAuth === "consumidora" ? Number(consumoCadastro) : 0,
    };

    setUsuarios((prev) => [...prev, novoUsuario]);
    entrarNoSistema(novoUsuario);
  }

  function entrarNoSistema(usuario) {
    setUsuarioLogado(usuario);
    setBairroBusca(usuario.bairro);
    setBairroOferta(usuario.bairro);
    setConsumoBusca(usuario.consumoMensalKwh || 200);
    setMatches([]);
    setAvisoOferta("");
  }

  function handleSair() {
    setUsuarioLogado(null);
    setEmail("");
    setSenha("");
    setErroAuth("");
    setMatches([]);
  }

  // --- FUNÇÕES DA GERADORA ---
  function handlePublicarOferta(e) {
    e.preventDefault();

    const novaOferta = {
      id: `of-${Date.now()}`,
      geradoraEmail: usuarioLogado.email,
      nome: usuarioLogado.nome,
      tipo: usuarioLogado.tipoPessoa,
      bairro: bairroOferta,
      excedenteKwh: Number(excedenteKwh),
      doacao: modalidade === "doacao",
      valorKwh: modalidade === "doacao" ? 0 : Number(valorKwh),
    };

    setOfertas((prev) => [novaOferta, ...prev]);
    setAvisoOferta("Oferta publicada! Ela já está disponível para match das consumidoras.");
    setTimeout(() => setAvisoOferta(""), 4000);
  }

  function handleRemoverOferta(id) {
    setOfertas((prev) => prev.filter((o) => o.id !== id));
  }

  // --- FUNÇÕES DA CONSUMIDORA (MATCH COM IA) ---
  async function handleBuscarMatch(e) {
    e.preventDefault();
    setCarregandoMatch(true);
    setUsandoFallback(false);

    const consumidor = {
      nome: usuarioLogado.nome,
      bairro: bairroBusca,
      consumoMensalKwh: Number(consumoBusca),
      prefereDoacao,
    };

    try {
      const resultadoIA = await buscarMatchesComIA(consumidor, ofertas);

      const listaCompleta = resultadoIA
        .map((match) => {
          const oferta = ofertas.find((o) => o.id === match.produtorId);
          return oferta ? { ...match, oferta } : null;
        })
        .filter(Boolean)
        .sort((a, b) => b.pontuacao - a.pontuacao);

      setMatches(listaCompleta);
    } catch (erro) {
      console.warn("Fallback local ativado:", erro);
      setUsandoFallback(true);

      const fallback = ofertas
        .map((oferta) => {
          let pontos = 50;
          if (oferta.bairro.toLowerCase() === bairroBusca.toLowerCase()) pontos += 30;
          if (prefereDoacao && oferta.doacao) pontos += 20;
          if (oferta.excedenteKwh >= consumoBusca) pontos += 10;

          const kwhAproveitados = Math.min(Number(consumoBusca), oferta.excedenteKwh);
          const economia = oferta.doacao
            ? Math.round(kwhAproveitados * 0.85)
            : Math.round(kwhAproveitados * Math.max(0.85 - oferta.valorKwh, 0.1));

          return {
            produtorId: oferta.id,
            pontuacao: Math.min(pontos, 99),
            motivo:
              oferta.bairro.toLowerCase() === bairroBusca.toLowerCase()
                ? `Mesmo bairro (${oferta.bairro}) com ${oferta.doacao ? "doação gratuita" : `energia a R$ ${oferta.valorKwh.toFixed(2)}/kWh`}.`
                : `Disponível em ${oferta.bairro} com ${oferta.excedenteKwh} kWh de excedente.`,
            economiaEstimadaReais: economia,
            oferta,
          };
        })
        .sort((a, b) => b.pontuacao - a.pontuacao);

      setMatches(fallback);
    } finally {
      setCarregandoMatch(false);
    }
  }

  function handleSolicitarConexao(oferta) {
    const jaSolicitou = solicitacoes.some(
      (s) => s.ofertaId === oferta.id && s.consumidoraEmail === usuarioLogado.email
    );
    if (jaSolicitou) return;

    const novaSolicitacao = {
      id: `sol-${Date.now()}`,
      ofertaId: oferta.id,
      geradoraEmail: oferta.geradoraEmail,
      consumidoraNome: usuarioLogado.nome,
      consumidoraEmail: usuarioLogado.email,
      consumidoraBairro: bairroBusca,
      consumoKwh: Number(consumoBusca),
      data: new Date().toLocaleDateString("pt-BR"),
    };

    setSolicitacoes((prev) => [novaSolicitacao, ...prev]);
  }

  // =========================================================================
  // 1. TELA DE LOGIN / CADASTRO
  // =========================================================================
  if (!usuarioLogado) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8 space-y-6">
          {/* Logo */}
          <div className="text-center space-y-1">
            <div className="text-4xl">☀️</div>
            <h1 className="text-2xl font-bold text-slate-900">SunShare</h1>
            <p className="text-sm text-slate-500">
              Compartilhamento inteligente de energia solar
            </p>
          </div>

          {/* Escolha de Perfil (Consumidora vs Geradora) */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">
              Como você deseja acessar?
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setPerfilAuth("consumidora");
                  setErroAuth("");
                }}
                className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer ${
                  perfilAuth === "consumidora"
                    ? "border-amber-500 bg-amber-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="text-xl mb-1">🏠</div>
                <div className="font-bold text-sm text-slate-900">Consumidora</div>
                <div className="text-xs text-slate-500">Quero receber/comprar energia</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPerfilAuth("geradora");
                  setErroAuth("");
                }}
                className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer ${
                  perfilAuth === "geradora"
                    ? "border-amber-500 bg-amber-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="text-xl mb-1">⚡</div>
                <div className="font-bold text-sm text-slate-900">Geradora</div>
                <div className="text-xs text-slate-500">Tenho placas e quero ofertar</div>
              </button>
            </div>
          </div>

          {/* Abas Entrar / Criar Conta */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setModoAuth("login");
                setErroAuth("");
              }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                modoAuth === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setModoAuth("cadastro");
                setErroAuth("");
              }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
                modoAuth === "cadastro" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              }`}
            >
              Criar Conta
            </button>
          </div>

          {erroAuth && (
            <div className="bg-red-50 text-red-700 text-xs p-3 rounded-xl border border-red-200">
              {erroAuth}
            </div>
          )}

          {/* Formulário */}
          <form onSubmit={modoAuth === "login" ? handleLogin : handleCadastro} className="space-y-4">
            {modoAuth === "cadastro" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nome completo ou da Empresa
                  </label>
                  <input
                    type="text"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex: Casa da Ana ou Padaria Sol"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Tipo
                    </label>
                    <select
                      value={tipoPessoa}
                      onChange={(e) => setTipoPessoa(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    >
                      <option value="Residência">Residência</option>
                      <option value="Empresa">Empresa</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Bairro
                    </label>
                    <select
                      value={bairro}
                      onChange={(e) => setBairro(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    >
                      <option value="Centro">Centro</option>
                      <option value="Adrianópolis">Adrianópolis</option>
                      <option value="Parque 10">Parque 10</option>
                      <option value="Vieiralves">Vieiralves</option>
                    </select>
                  </div>
                </div>

                {perfilAuth === "consumidora" && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Consumo médio mensal (kWh)
                    </label>
                    <input
                      type="number"
                      min="30"
                      required
                      value={consumoCadastro}
                      onChange={(e) => setConsumoCadastro(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">E-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Senha</label>
              <input
                type="password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 rounded-xl shadow-sm transition cursor-pointer"
            >
              {modoAuth === "login"
                ? `Entrar como ${perfilAuth === "consumidora" ? "Consumidora" : "Geradora"}`
                : `Cadastrar como ${perfilAuth === "consumidora" ? "Consumidora" : "Geradora"}`}
            </button>
          </form>

          {/* Atalho rápido para testes na apresentação */}
          {modoAuth === "login" && (
            <div className="pt-2 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-400 mb-2">Acesso rápido para demonstração:</p>
              <div className="flex gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setPerfilAuth("consumidora");
                    setEmail("consumidor@sunshare.com");
                    setSenha("123");
                  }}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Preencher Consumidora
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPerfilAuth("geradora");
                    setEmail("geradora@sunshare.com");
                    setSenha("123");
                  }}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Preencher Geradora
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. SISTEMA LOGADO (CABEÇALHO COMPARTILHADO + PAINEL DO PERFIL)
  // =========================================================================
  const minhasOfertas = ofertas.filter((o) => o.geradoraEmail === usuarioLogado.email);
  const minhasSolicitacoesRecebidas = solicitacoes.filter(
    (s) => s.geradoraEmail === usuarioLogado.email
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-12">
      {/* Cabeçalho */}
      <header className="bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">☀️ SunShare</h1>
            <p className="text-amber-100 text-xs">
              {usuarioLogado.nome} • Perfil:{" "}
              <strong className="uppercase">{usuarioLogado.perfil}</strong>
            </p>
          </div>
          <button
            onClick={handleSair}
            className="bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
          >
            Sair / Trocar Perfil
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8 space-y-8">
        {/* ================= PAINEL DA GERADORA ================= */}
        {usuarioLogado.perfil === "geradora" && (
          <>
            {/* Formulário para publicar oferta */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                ⚡ Publicar Oferta de Excedente Solar
              </h2>
              <p className="text-sm text-slate-500 mb-4">
                Sua oferta ficará disponível imediatamente para o match das consumidoras.
              </p>

              {avisoOferta && (
                <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-xl">
                  ✓ {avisoOferta}
                </div>
              )}

              <form onSubmit={handlePublicarOferta} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Excedente disponível (kWh/mês)
                  </label>
                  <input
                    type="number"
                    min="20"
                    required
                    value={excedenteKwh}
                    onChange={(e) => setExcedenteKwh(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Bairro da geração
                  </label>
                  <select
                    value={bairroOferta}
                    onChange={(e) => setBairroOferta(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="Centro">Centro</option>
                    <option value="Adrianópolis">Adrianópolis</option>
                    <option value="Parque 10">Parque 10</option>
                    <option value="Vieiralves">Vieiralves</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Modalidade
                  </label>
                  <select
                    value={modalidade}
                    onChange={(e) => setModalidade(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="venda">Venda de excedente</option>
                    <option value="doacao">Doação gratuita</option>
                  </select>
                </div>

                {modalidade === "venda" && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Valor por kWh (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.05"
                      required
                      value={valorKwh}
                      onChange={(e) => setValorKwh(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>
                )}

                <div className="md:col-span-2 pt-2">
                  <button
                    type="submit"
                    className="bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
                  >
                    Publicar Oferta Agora
                  </button>
                </div>
              </form>
            </section>

            {/* Minhas Ofertas Publicadas */}
            <section className="space-y-3">
              <h3 className="text-lg font-bold text-slate-900">
                Minhas Ofertas Ativas ({minhasOfertas.length})
              </h3>
              {minhasOfertas.length === 0 ? (
                <p className="text-sm text-slate-500 bg-white p-6 rounded-2xl border border-slate-200">
                  Você ainda não publicou nenhuma oferta. Use o formulário acima para começar.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {minhasOfertas.map((of) => (
                    <div
                      key={of.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 flex justify-between items-center"
                    >
                      <div>
                        <span className="text-xs font-semibold uppercase text-amber-600">
                          {of.bairro} • {of.doacao ? "Doação Gratuita" : `R$ ${of.valorKwh.toFixed(2)}/kWh`}
                        </span>
                        <p className="text-lg font-bold text-slate-900">{of.excedenteKwh} kWh disponíveis</p>
                      </div>
                      <button
                        onClick={() => handleRemoverOferta(of.id)}
                        className="text-xs text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg font-medium cursor-pointer"
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Solicitações recebidas de Consumidoras */}
            <section className="space-y-3">
              <h3 className="text-lg font-bold text-slate-900">
                Solicitações de Match Recebidas ({minhasSolicitacoesRecebidas.length})
              </h3>
              {minhasSolicitacoesRecebidas.length === 0 ? (
                <p className="text-sm text-slate-500 bg-white p-6 rounded-2xl border border-slate-200">
                  Nenhuma consumidora solicitou conexão ainda.
                </p>
              ) : (
                <div className="space-y-3">
                  {minhasSolicitacoesRecebidas.map((sol) => (
                    <div
                      key={sol.id}
                      className="bg-white rounded-2xl border border-emerald-200 p-4 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{sol.consumidoraNome}</p>
                        <p className="text-xs text-slate-500">
                          Bairro: {sol.consumidoraBairro} • Consumo: {sol.consumoKwh} kWh/mês • {sol.data}
                        </p>
                      </div>
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full">
                        Match Solicitado
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* ================= PAINEL DA CONSUMIDORA ================= */}
        {usuarioLogado.perfil === "consumidora" && (
          <>
            {/* Busca de Match com IA */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                ✨ Encontrar Match de Energia Solar
              </h2>
              <p className="text-sm text-slate-500 mb-4">
                Atualmente existem <strong>{ofertas.length} ofertas</strong> publicadas por geradoras.
              </p>

              <form onSubmit={handleBuscarMatch} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Seu bairro
                  </label>
                  <select
                    value={bairroBusca}
                    onChange={(e) => setBairroBusca(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  >
                    <option value="Centro">Centro</option>
                    <option value="Adrianópolis">Adrianópolis</option>
                    <option value="Parque 10">Parque 10</option>
                    <option value="Vieiralves">Vieiralves</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Seu consumo mensal (kWh)
                  </label>
                  <input
                    type="number"
                    min="30"
                    required
                    value={consumoBusca}
                    onChange={(e) => setConsumoBusca(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prefereDoacao}
                      onChange={(e) => setPrefereDoacao(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-amber-500"
                    />
                    Priorizar ofertas de doação gratuita
                  </label>

                  <button
                    type="submit"
                    disabled={carregandoMatch || ofertas.length === 0}
                    className="bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white font-semibold px-6 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
                  >
                    {carregandoMatch ? "Analisando ofertas com IA..." : "Dar Match com IA"}
                  </button>
                </div>
              </form>
            </section>

            {usandoFallback && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs px-4 py-3 rounded-xl">
                Modo offline ativado (verifique a chave <code>VITE_GEMINI_API_KEY</code> no <code>.env</code> para usar o Gemini em tempo real).
              </div>
            )}

            {/* Cards dos Matches */}
            {matches.length > 0 && (
              <section className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900">
                  Melhores Ofertas para Você ({matches.length})
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matches.map((item) => {
                    const { oferta } = item;
                    const jaSolicitou = solicitacoes.some(
                      (s) => s.ofertaId === oferta.id && s.consumidoraEmail === usuarioLogado.email
                    );

                    return (
                      <div
                        key={oferta.id}
                        className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-xs font-medium uppercase text-slate-500">
                                {oferta.tipo} • {oferta.bairro}
                              </span>
                              <h4 className="text-lg font-bold text-slate-900">{oferta.nome}</h4>
                            </div>
                            <span className="bg-emerald-100 text-emerald-800 font-bold text-sm px-3 py-1 rounded-full shrink-0">
                              {item.pontuacao}% Match
                            </span>
                          </div>

                          <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                            ✨ {item.motivo}
                          </p>

                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="bg-slate-50 rounded-lg p-2">
                              <p className="text-xs text-slate-500">Excedente</p>
                              <p className="font-semibold text-sm">{oferta.excedenteKwh} kWh</p>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-2">
                              <p className="text-xs text-slate-500">Modalidade</p>
                              <p className={`font-semibold text-sm ${oferta.doacao ? "text-emerald-600" : "text-slate-800"}`}>
                                {oferta.doacao ? "Doação" : `R$ ${oferta.valorKwh.toFixed(2)}`}
                              </p>
                            </div>
                            <div className="bg-slate-50 rounded-lg p-2">
                              <p className="text-xs text-slate-500">Economia</p>
                              <p className="font-semibold text-sm text-emerald-600">
                                ~R$ {item.economiaEstimadaReais ?? 0}
                              </p>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleSolicitarConexao(oferta)}
                          disabled={jaSolicitou}
                          className={`w-full py-2.5 rounded-xl font-semibold text-sm transition cursor-pointer ${
                            jaSolicitou
                              ? "bg-emerald-100 text-emerald-700 cursor-default"
                              : "bg-slate-900 hover:bg-slate-800 text-white"
                          }`}
                        >
                          {jaSolicitou ? "✓ Match Solicitado!" : "Quero esse Match"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}