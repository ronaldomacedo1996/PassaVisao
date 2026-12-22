import { useMemo, useState } from "react";
import {
  Search, MapPin, ShoppingBag, Heart, Store, UserRound, Menu, X,
  ChevronRight, ArrowRight, Star, Clock3, Tag, SlidersHorizontal,
  Utensils, ShoppingBasket, Shirt, Sparkles, Wrench, Pill, Smartphone,
  Plus, Minus, MessageCircle, ShieldCheck, Bike, BadgePercent, MapPinned
} from "lucide-react";

type Category = { name: string; icon: typeof ShoppingBasket; tone: string };
type Shop = { id: number; name: string; kind: string; rating: string; time: string; image: string; tag?: string };
type Product = { id: number; name: string; shop: string; price: number; oldPrice?: number; image: string; category: string };

const categories: Category[] = [
  { name: "Mercados", icon: ShoppingBasket, tone: "mint" },
  { name: "Alimentação", icon: Utensils, tone: "peach" },
  { name: "Moda", icon: Shirt, tone: "lavender" },
  { name: "Beleza", icon: Sparkles, tone: "pink" },
  { name: "Serviços", icon: Wrench, tone: "blue" },
  { name: "Farmácias", icon: Pill, tone: "green" },
  { name: "Eletrônicos", icon: Smartphone, tone: "yellow" },
  { name: "Ver tudo", icon: SlidersHorizontal, tone: "gray" },
];

const shops: Shop[] = [
  { id: 1, name: "Mercadinho do Bairro", kind: "Mercado • Mercearia", rating: "4,9", time: "20–35 min", image: "https://images.unsplash.com/photo-1604719312566-8912e9c8a213?w=700&q=85", tag: "Mais procurado" },
  { id: 2, name: "Sabor da Vila", kind: "Restaurante • Comida caseira", rating: "4,8", time: "25–40 min", image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700&q=85", tag: "Feito com carinho" },
  { id: 3, name: "Empório da Moda", kind: "Moda • Acessórios", rating: "4,7", time: "Retirada na loja", image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=700&q=85" },
  { id: 4, name: "Ponto da Beleza", kind: "Beleza • Cosméticos", rating: "4,9", time: "Consulte a loja", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&q=85" },
];

const products: Product[] = [
  { id: 1, name: "Cesta de frutas selecionadas", shop: "Mercadinho do Bairro", price: 18.9, oldPrice: 22.9, image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&q=85", category: "Mercados" },
  { id: 2, name: "Prato feito do dia", shop: "Sabor da Vila", price: 19.9, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=85", category: "Alimentação" },
  { id: 3, name: "Kit cuidados pessoais", shop: "Ponto da Beleza", price: 32.5, oldPrice: 39.9, image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=600&q=85", category: "Beleza" },
  { id: 4, name: "Camiseta básica", shop: "Empório da Moda", price: 39.9, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=85", category: "Moda" },
];

const money = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");
  const [tab, setTab] = useState("Início");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [cart, setCart] = useState<Product[]>([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [notice, setNotice] = useState("");

  const filteredProducts = useMemo(() => products.filter(p =>
    (category === "Todos" || p.category === category) &&
    (query.trim() === "" || (p.name + p.shop + p.category).toLowerCase().includes(query.toLowerCase()))
  ), [category, query]);

  const filteredShops = useMemo(() => shops.filter(s =>
    query.trim() === "" || (s.name + s.kind).toLowerCase().includes(query.toLowerCase())
  ), [query]);

  const toggleFavorite = (id: number) => setFavorites(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  const addToCart = (p: Product) => {
    if (cart.length && cart[0].shop !== p.shop) {
      setNotice("Seu carrinho reúne itens de uma loja por vez. Finalize ou esvazie o carrinho atual para escolher outra loja.");
      return;
    }
    setCart(old => [...old, p]);
    setNotice(p.name + " adicionado ao carrinho.");
    window.setTimeout(() => setNotice(""), 2600);
  };
  const total = cart.reduce((sum, p) => sum + p.price, 0);

  const nav = ["Início", "Buscar", "Favoritos", "Lojas", "Para você"];
  return (
    <div className="app-shell">
      <div className="top-strip"><div className="container strip-inner"><span><MapPin size={13} /> Você está em <b>Mãe Luiza, Natal - RN</b></span><span className="strip-right">Valorize o comércio local <span className="strip-dot">•</span> Compre de quem está perto</span></div></div>
      <header className="header">
        <div className="container header-inner">
          <button className="mobile-menu icon-button" aria-label="Abrir menu" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <Menu />}</button>
          <button className="brand" onClick={() => { setTab("Início"); setCategory("Todos"); }} aria-label="PASSA A VISÃO início">
            <span className="brand-mark"><MapPinned size={24} strokeWidth={2.5} /></span>
            <span className="brand-type"><strong>PASSA A VISÃO</strong><small>O comércio do seu bairro na sua mão!</small></span>
          </button>
          <div className="header-search"><Search size={19} /><input value={query} onChange={e => { setQuery(e.target.value); setTab("Buscar"); }} placeholder="O que você está procurando hoje?" /><kbd>⌘ K</kbd></div>
          <div className="header-actions">
            <button className="location-button"><MapPin size={17} /><span><small>ENTREGANDO EM</small><b>Mãe Luiza</b></span><ChevronRight size={15} /></button>
            <button className="icon-button favorite-head" aria-label="Favoritos" onClick={() => setTab("Favoritos")}><Heart size={21} /><i>{favorites.length}</i></button>
            <button className="cart-button" onClick={() => setShowCart(true)}><ShoppingBag size={19} /><span>Meu carrinho</span><b>{cart.length}</b></button>
          </div>
        </div>
        <nav className={`nav-bar ${mobileMenu ? "nav-open" : ""}`}><div className="container nav-inner">{nav.map(n => <button key={n} className={tab === n ? "nav-active" : ""} onClick={() => { setTab(n); setMobileMenu(false); if (n === "Buscar") document.getElementById("search-area")?.scrollIntoView({ behavior: "smooth" }); }}>{n}</button>)}<span className="nav-spacer" /><button className="merchant-link" onClick={() => setNotice("Área do comerciante: em breve você poderá cadastrar e administrar sua loja.")}><Store size={16} /> Quero anunciar minha loja <ArrowRight size={15} /></button></div></nav>
      </header>

      <main>
        <section className="hero container">
          <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot" /> A força do bairro está aqui</div><h1>O que você precisa,<br /><em>pertinho de você.</em></h1><p>Descubra lojas, produtos, serviços e ofertas de quem faz parte da sua comunidade.</p><div className="hero-search" id="search-area"><Search size={20} /><input value={query} onChange={e => { setQuery(e.target.value); setTab("Buscar"); }} placeholder="Busque por produto, loja ou serviço..." /><button onClick={() => setTab("Buscar")}>Buscar <ArrowRight size={16} /></button></div><div className="hero-trust"><span><ShieldCheck size={16} /> Comércio da comunidade</span><span><MapPin size={16} /> Perto de você</span><span><Heart size={16} /> Feito para o bairro</span></div></div>
          <div className="hero-art"><div className="hero-blob" /><img className="hero-photo" src="https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=1000&q=90" alt="Comerciante atendendo cliente em loja local" /><div className="floating-card float-top"><span className="float-icon"><Store size={17} /></span><span><b>Compre de quem é daqui</b><small>Fortaleça o comércio local</small></span></div><div className="floating-card float-bottom"><span className="float-icon yellow"><BadgePercent size={18} /></span><span><b>Ofertas do seu bairro</b><small>Novidades pertinho de você</small></span></div><div className="hero-sticker">♡ <small>feito<br />no bairro</small></div></div>
        </section>

        <section className="category-section container"><div className="section-heading"><div><span className="section-kicker">EXPLORE</span><h2>O que você procura?</h2></div><button className="text-link" onClick={() => setCategory("Todos")}>Ver todas as categorias <ArrowRight size={16} /></button></div><div className="category-grid">{categories.map(c => { const Icon = c.icon; return <button key={c.name} className="category-card" onClick={() => { setCategory(c.name === "Ver tudo" ? "Todos" : c.name); setTab("Buscar"); }}><span className={`category-icon ${c.tone}`}><Icon size={23} /></span><b>{c.name}</b><ChevronRight size={15} className="cat-arrow" /></button>; })}</div></section>

        <section className="local-banner container"><div className="local-icon"><MapPin size={23} /></div><div><b>Começamos por Mãe Luiza!</b><p>Uma vitrine digital para valorizar quem empreende no nosso bairro.</p></div><span className="local-pill">Natal • RN</span><div className="banner-decoration">PV</div></section>

        <section className="content-section container">
          <div className="section-heading"><div><span className="section-kicker">PERTINHO DE VOCÊ</span><h2>{query ? "Resultados da busca" : "Lojas em destaque"}</h2><p className="section-sub">Conheça quem movimenta a economia local.</p></div><button className="text-link" onClick={() => setTab("Lojas")}>Explorar lojas <ArrowRight size={16} /></button></div>
          <div className="shop-grid">{filteredShops.map(s => <article className="shop-card" key={s.id}><div className="shop-image"><img src={s.image} alt={s.name} />{s.tag && <span className="shop-tag">{s.tag}</span>}<button className={`heart-button ${favorites.includes(s.id + 100) ? "hearted" : ""}`} aria-label="Favoritar loja" onClick={() => toggleFavorite(s.id + 100)}><Heart size={18} fill={favorites.includes(s.id + 100) ? "currentColor" : "none"} /></button></div><div className="shop-info"><div className="shop-title"><h3>{s.name}</h3><span><Star size={14} fill="currentColor" /> {s.rating}</span></div><p>{s.kind}</p><div className="shop-meta"><span><Clock3 size={14} /> {s.time}</span><span className="open-status"><i /> Consulte disponibilidade</span></div><button className="shop-visit" onClick={() => setNotice("Página da loja " + s.name + ": catálogo e contato serão conectados ao cadastro do comerciante.")}>Conhecer loja <ArrowRight size={15} /></button></div></article>)}</div>
        </section>

        <section className="product-section"><div className="container"><div className="section-heading"><div><span className="section-kicker">BONS ACHADOS</span><h2>Ofertas e novidades</h2><p className="section-sub">Produtos selecionados das lojas da comunidade.</p></div><button className="text-link" onClick={() => { setCategory("Todos"); setTab("Buscar"); }}>Ver produtos <ArrowRight size={16} /></button></div><div className="filter-row"><button className={category === "Todos" ? "filter-active" : ""} onClick={() => setCategory("Todos")}>Todos</button>{["Mercados", "Alimentação", "Moda", "Beleza"].map(c => <button key={c} className={category === c ? "filter-active" : ""} onClick={() => setCategory(c)}>{c}</button>)}</div><div className="product-grid">{filteredProducts.map(p => <article className="product-card" key={p.id}><div className="product-image"><img src={p.image} alt={p.name} />{p.oldPrice && <span className="discount-tag">OFERTA</span>}<button className={`heart-button ${favorites.includes(p.id) ? "hearted" : ""}`} aria-label="Favoritar produto" onClick={() => toggleFavorite(p.id)}><Heart size={18} fill={favorites.includes(p.id) ? "currentColor" : "none"} /></button></div><div className="product-info"><small>{p.shop}</small><h3>{p.name}</h3><div className="price-line"><div><b>{money(p.price)}</b>{p.oldPrice && <del>{money(p.oldPrice)}</del>}</div><button className="add-button" aria-label="Adicionar ao carrinho" onClick={() => addToCart(p)}><Plus size={19} /></button></div></div></article>)}</div>{filteredProducts.length === 0 && <div className="empty-state">Não encontramos produtos com esse filtro. Experimente outra busca.</div>}</div></section>

        <section className="join-section container"><div className="join-illustration"><Store size={54} /><span>♡</span></div><div className="join-copy"><span className="section-kicker">VOCÊ É EMPREENDEDOR?</span><h2>Seu negócio merece<br />ser visto por todo o bairro.</h2><p>Coloque sua loja na vitrine digital da comunidade e fique mais perto de novos clientes.</p><button onClick={() => setNotice("Cadastro de comerciantes será disponibilizado na próxima etapa.")}>Quero cadastrar minha loja <ArrowRight size={17} /></button></div><div className="join-scribble">Seu bairro<br />tem valor!</div></section>
      </main>

      <footer className="footer"><div className="container footer-main"><div className="footer-brand"><div className="brand"><span className="brand-mark"><MapPinned size={24} /></span><span className="brand-type"><strong>PASSA A VISÃO</strong><small>O comércio do seu bairro na sua mão!</small></span></div><p>Conectando pessoas, negócios e oportunidades. Fortalecendo a economia de cada comunidade.</p></div><div className="footer-col"><b>Explore</b><button onClick={() => setTab("Lojas")}>Lojas do bairro</button><button onClick={() => setTab("Buscar")}>Produtos e ofertas</button><button onClick={() => setTab("Buscar")}>Serviços</button></div><div className="footer-col"><b>Participe</b><button onClick={() => setNotice("Área do comerciante em preparação.")}>Cadastre sua loja</button><button onClick={() => setNotice("Canal de contato em preparação.")}>Fale conosco</button><button onClick={() => setNotice("Política de privacidade será publicada antes do lançamento.")}>Privacidade</button></div><div className="footer-location"><MapPin size={19} /><b>Feito no bairro, para o bairro.</b><span>Mãe Luiza • Natal, RN</span></div></div><div className="container footer-bottom"><span>© 2026 PASSA A VISÃO. Todos os direitos reservados.</span><span>Valorize o comércio local. 💚</span></div></footer>

      {notice && <div className="toast" role="status"><span>{notice}</span><button onClick={() => setNotice("")}><X size={16} /></button></div>}
      {showCart && <div className="drawer-backdrop" onClick={() => setShowCart(false)}><aside className="cart-drawer" onClick={e => e.stopPropagation()}><div className="drawer-head"><div><small>SEU PEDIDO</small><h2>Meu carrinho ({cart.length})</h2></div><button className="icon-button" onClick={() => setShowCart(false)}><X /></button></div>{cart.length === 0 ? <div className="cart-empty"><ShoppingBag size={42} /><b>Seu carrinho está vazio</b><p>Explore as lojas do bairro e encontre algo especial.</p><button onClick={() => setShowCart(false)}>Continuar explorando</button></div> : <><div className="cart-items">{cart.map((p,i) => <div className="cart-item" key={i}><img src={p.image} alt="" /><div><b>{p.name}</b><small>{p.shop}</small><strong>{money(p.price)}</strong></div><button aria-label="Remover item" onClick={() => setCart(old => old.filter((_,j) => j !== i))}><Minus size={16} /></button></div>)}</div><div className="cart-total"><span>Subtotal ilustrativo</span><b>{money(total)}</b></div><p className="cart-disclaimer">Este carrinho é uma demonstração. A disponibilidade, entrega e preço final devem ser confirmados diretamente com a loja.</p><button className="checkout-button" onClick={() => setNotice("Na próxima etapa, o pedido será encaminhado à loja pelo WhatsApp para confirmação.")}><MessageCircle size={18} /> Continuar pelo WhatsApp</button></>}</aside></div>}
      <div className="mobile-bottom"><button onClick={() => setTab("Início")}><Store size={19} /><small>Início</small></button><button onClick={() => setTab("Buscar")}><Search size={19} /><small>Buscar</small></button><button onClick={() => setTab("Favoritos")}><Heart size={19} /><small>Favoritos</small></button><button onClick={() => setShowCart(true)}><ShoppingBag size={19} /><small>Carrinho</small></button><button onClick={() => setNotice("Perfil de usuário será habilitado com autenticação.")}><UserRound size={19} /><small>Perfil</small></button></div>
    </div>
  );
}
