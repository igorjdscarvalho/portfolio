/* =====================================================================
   IDIOMA (PT / EN)
   O site tem UMA página só por endereço: o inglês não é uma cópia, é o mesmo HTML com os textos trocados na hora em que a página abre.
   - O português é o texto que está no HTML. Para o inglês, este arquivo tem um dicionário (lá embaixo): "texto em português" → "texto em inglês".
   - O idioma padrão segue o do navegador (português → PT; qualquer outro → EN). Ao usar o botão, a escolha vale enquanto a pessoa navega pelas páginas (sessionStorage);
     se ela atualizar a página (F5) ou voltar outro dia, volta ao padrão do navegador. (Esse reset é feito pelo script do <head> de cada página.)
   - Também dá para abrir direto em inglês com ?lang=en no endereço.
   - O botão PT / EN (.lang, no topo) troca os textos na hora, sem recarregar nem piscar (window.i18n.set). Quem monta texto por script ouve o evento
     "i18n:change" na window e refaz a sua parte (palavra rotativa, textos em letras do Processo/Sobre, formulário, posts).
     Elementos com data-i18n-skip são ignorados pela troca (o script que os criou cuida deles).
   Para mudar uma tradução: ache o texto em português no dicionário e edite só o lado direito.
   Para um texto novo no HTML: acrescente um par ["português", "inglês"] no dicionário (o texto precisa ser idêntico ao do HTML).
     • Blocos com marcação dentro (<span class="nb">, <br>...) entram em BLOCOS, com o HTML completo dos dois lados.
     • Texto simples, atributos (alt, aria-label, title...) e textos criados por script entram em TEXTOS.
   Um elemento com data-en="..." usa esse texto em inglês direto, sem passar pelo dicionário (útil quando a mesma palavra tem tradução diferente em outro lugar).
   Nos scripts, use i18n.t("texto em português") para obter o texto no idioma atual.
   ===================================================================== */
(() => {
  const root = document.documentElement;
  let LANG = "pt";
  try {
    const q = /[?&]lang=(en|pt)(?:&|#|$)/.exec(location.search);
    LANG = q ? q[1] : sessionStorage.getItem("lang");
    if (LANG !== "en" && LANG !== "pt") {                       // ainda não escolheu: segue o idioma do navegador (português → PT; qualquer outro → EN)
      const n = (navigator.languages && navigator.languages[0]) || navigator.language || "pt";
      LANG = /^pt/i.test(n) ? "pt" : "en";
    }
  } catch (e) {}
  root.lang = LANG === "en" ? "en" : "pt-BR";
  root.classList.toggle("is-en", LANG === "en");

  /* ===== Dicionário: português → inglês ===== */
  const BLOCOS = [
    /* index.ht */
    ["Comunicação visual <span class=\"lead__s\">sempre </span>com a mesma", "Visual communication <span class=\"lead__s\"></span>with the same"],
    ["Design pensado<br>com estratégia", "Design crafted<br>with strategy"],
    ["Do primeiro traço à publicação: o que eu faço pela sua marca <span class=\"nbd\">e <span class=\"nbw\">o que você recebe</span> em cada&nbsp;serviço.</span>", "From the first sketch to publication: what I do for your brand <span class=\"nbd\">and <span class=\"nbw\">what you get</span> in each&nbsp;service.</span>"],
    ["A base visual que faz a sua marca ser reconhecida e lembrada, <span class=\"nbx\"><span class=\"nb\">com coerência</span> em cada ponto de contato, do <span class=\"nbw\">digital ao físico.</span></span>", "The visual foundation that makes your brand recognized and remembered, <span class=\"nbx\"><span class=\"nb\">with consistency</span> at every touchpoint, from <span class=\"nbw\">digital to physical.</span></span>"],
    ["Um perfil organizado para deixar clara <span class=\"nbm\">a sua</span> proposta de valor <span class=\"nbd\">já na primeira visita de&nbsp;quem&nbsp;chega.</span>", "A well-organized profile that makes <span class=\"nbm\">your</span> value proposition clear <span class=\"nbd\">from the very first&nbsp;visit.</span>"],
    ["<span class=\"pdp\">+</span> Linha visual do feed definida, <span class=\"nbm\">com 4 posts</span>", "<span class=\"pdp\">+</span> Visual feed style defined, <span class=\"nbm\">with 4 posts</span>"],
    ["Presença constante e estratégica <span class=\"nbm\">nas redes,</span> com uma comunicação alinhada&nbsp;à&nbsp;identidade e aos objetivos do&nbsp;seu&nbsp;negócio.", "Consistent, strategic presence <span class=\"nbm\">on social media,</span> with communication aligned with your brand identity and the goals of&nbsp;your&nbsp;business."],
    ["<span class=\"pdp\">+</span> Vídeos finalizados no <span class=\"nbm\">formato da plataforma</span>", "<span class=\"pdp\">+</span> Finished videos in the <span class=\"nbm\">platform’s format</span>"],
    ["Cartões, folders, flyers e embalagens que levam a identidade <span class=\"nb7 nbs\">da marca também para</span> o papel, <span class=\"nb7 nbs\">com a </span><span class=\"nb\">mesma coerência.</span>", "Business cards, brochures, flyers and packaging that carry the brand identity <span class=\"nb7 nbs\">to paper too,</span> <span class=\"nb7 nbs\">with the </span><span class=\"nb\">same consistency.</span>"],
    ["Um design bem pensado continua trabalhando por você depois da entrega. Agora é <span class=\"nbm\">a vez</span> do seu <span class=\"pnb\"><em>negócio</em> crescer.</span>", "Well-thought-out design keeps working for you after delivery. Now it’s <span class=\"nbm\">time</span> for your <span class=\"pnb\"><em>business</em> to grow.</span>"],
    ["“Há <span class=\"apix acount\" data-to=\"6\">06</span> anos crio soluções visuais para marcas e negócios que querem comunicar com <span class=\"apix\">clareza</span>.”", "“For <span class=\"apix acount\" data-to=\"6\">06</span> years I’ve been creating visual solutions for brands and businesses that want to communicate with <span class=\"apix\">clarity</span>.”"],
    ["Vamos conversar<span class=\"pk-q\">?</span><span class=\"pk-more\"> sobre o seu projeto?</span>", "Let’s talk<span class=\"pk-q\">?</span><span class=\"pk-more\"> about your project?</span>"],
    /* algum-cr */
    ["<span>Identidade Visual</span>, <span>Landing Page</span>", "<span>Visual Identity</span>, <span>Landing Page</span>"],
    /* comum */
    ["Quer algo assim para<br class=\"br-m\"> a sua marca?", "Want something like this<br class=\"br-m\"> for your brand?"],
    ["<span class=\"ig-note__lead\">Clique na foto de perfil para ver os stories.</span><br>Os posts com este ícone&nbsp;<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M8 2h11a3 3 0 0 1 3 3v11a1 1 0 1 1-2 0V5a1 1 0 0 0-1-1H8a1 1 0 1 1 0-2zM4 6h11a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z\"></path></svg>&nbsp;no canto são<br>carrosséis: têm mais de uma tela.<br>Clique em um post para abrir.", "<span class=\"ig-note__lead\">Click the profile picture to see the stories.</span><br>Posts with this icon&nbsp;<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M8 2h11a3 3 0 0 1 3 3v11a1 1 0 1 1-2 0V5a1 1 0 0 0-1-1H8a1 1 0 1 1 0-2zM4 6h11a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z\"></path></svg>&nbsp;in the corner are<br>carousels: they have more than one slide.<br>Click a post to open it."],
    /* serenia. */
    ["<span>Identidade Visual</span>, <span>Branding</span>", "<span>Visual Identity</span>, <span>Branding</span>"],
  ];

  const TEXTOS = [
    ["Igor Carvalho — Designer gráfico, direção de arte e UI", "Igor Carvalho — Graphic designer, art direction and UI"],
    ["Igor Carvalho, designer gráfico e diretor de arte. Identidade visual, redes sociais, sites e vídeos para marcas. Disponível para novos projetos.", "Igor Carvalho, graphic designer and art director. Visual identity, social media, websites and videos for brands. Available for new projects."],
    ["Serenia Aromas — Identidade visual e branding | Igor Carvalho", "Serenia Aromas — Visual identity and branding | Igor Carvalho"],
    ["Identidade visual e branding da Serenia Aromas, marca de velas aromáticas e perfumes para casa: símbolo, cores, tipografia e rótulos.", "Visual identity and branding for Serenia Aromas, a home candle and fragrance brand: symbol, colors, typography and labels."],
    ["Serenia Aromas: identidade visual e branding, por Igor Carvalho", "Serenia Aromas: visual identity and branding, by Igor Carvalho"],
    ["Lopes ARQ — Identidade visual e landing page | Igor Carvalho", "Lopes ARQ — Visual identity and landing page | Igor Carvalho"],
    ["Identidade visual e landing page do estúdio de arquitetura Lopes ARQ, com símbolo inspirado na Tríade Vitruviana e na Bauhaus.", "Visual identity and landing page for the architecture studio Lopes ARQ, with a symbol inspired by the Vitruvian triad and Bauhaus."],
    ["Lopes ARQ: identidade visual e landing page, por Igor Carvalho", "Lopes ARQ: visual identity and landing page, by Igor Carvalho"],
    ["Algum Criativo — Identidade visual e landing page | Igor Carvalho", "Algum Criativo — Visual identity and landing page | Igor Carvalho"],
    ["Identidade visual e landing page do Algum Criativo, estúdio de design, com o “A” reinventado e a estrela de quatro pontas como símbolos.", "Visual identity and landing page for Algum Criativo, a design studio, built around a reinvented “A” and a four-pointed star."],
    ["Algum Criativo: identidade visual e landing page, por Igor Carvalho", "Algum Criativo: visual identity and landing page, by Igor Carvalho"],
    ["PROP — Design para redes sociais | Igor Carvalho", "PROP — Social media design | Igor Carvalho"],
    ["Design para redes sociais da PROP, sobre produtividade e desenvolvimento pessoal: feed, carrosséis e stories com conceitos visuais marcantes.", "Social media design for PROP, on productivity and personal development: feed, carousels and stories with striking visual concepts."],
    ["PROP: design para redes sociais, por Igor Carvalho", "PROP: social media design, by Igor Carvalho"],
    ["Dani Ferri — Design para redes sociais | Igor Carvalho", "Dani Ferri — Social media design | Igor Carvalho"],
    ["Design para redes sociais de Dani Ferri, voltado a empreendedores do delivery: feed, carrosséis e stories em tom direto e motivador.", "Social media design for Dani Ferri, aimed at delivery entrepreneurs: feed, carousels and stories in a direct, motivating tone."],
    ["Dani Ferri: design para redes sociais, por Igor Carvalho", "Dani Ferri: social media design, by Igor Carvalho"],
    ["Botigelli Oftalmologia — Design para redes sociais | Igor Carvalho", "Botigelli Oftalmologia — Social media design | Igor Carvalho"],
    ["Design para redes sociais da Botigelli Oftalmologia: feed, carrosséis e stories que aproximam a saúde ocular do dia a dia dos pacientes.", "Social media design for Botigelli Oftalmologia: feed, carousels and stories that bring eye care closer to patients’ daily lives."],
    ["Botigelli Oftalmologia: design para redes sociais, por Igor Carvalho", "Botigelli Oftalmologia: social media design, by Igor Carvalho"],
    ["Yuri Otani — Design para redes sociais | Igor Carvalho", "Yuri Otani — Social media design | Igor Carvalho"],
    ["Design para redes sociais do cirurgião plástico Yuri Otani: feed, carrosséis e stories que esclarecem dúvidas sobre procedimentos com um tom elegante e próximo.", "Social media design for plastic surgeon Yuri Otani: feed, carousels and stories that answer questions about procedures in an elegant, approachable tone."],
    ["Yuri Otani Cirurgia Plástica: design para redes sociais, por Igor Carvalho", "Yuri Otani Plastic Surgery: social media design, by Igor Carvalho"],
    ["Spa Nuna — Design para redes sociais | Igor Carvalho", "Spa Nuna — Social media design | Igor Carvalho"],
    ["Design para redes sociais do Spa Nuna: posts e stories com clima acolhedor, datas comemorativas e convites ao autocuidado.", "Social media design for Spa Nuna: posts and stories with a welcoming mood, commemorative dates and invitations to self-care."],
    ["Spa Nuna: design para redes sociais, por Igor Carvalho", "Spa Nuna: social media design, by Igor Carvalho"],
    ["Luciana Bernardes — Design para redes sociais | Igor Carvalho", "Luciana Bernardes — Social media design | Igor Carvalho"],
    ["Design para redes sociais de Luciana Bernardes, arquitetura e interiores: feed, carrossel e stories que mostram projetos de alto padrão com sofisticação e proximidade.", "Social media design for Luciana Bernardes, architecture and interiors: feed, carousel and stories that showcase high-end projects with sophistication and warmth."],
    ["Luciana Bernardes: design para redes sociais, por Igor Carvalho", "Luciana Bernardes: social media design, by Igor Carvalho"],
    ["Prudem Química — Design para redes sociais | Igor Carvalho", "Prudem Química — Social media design | Igor Carvalho"],
    ["Design para redes sociais da Prudem Química: produtos, informações do setor e conteúdos institucionais em uma sequência visual clara.", "Social media design for Prudem Química: products, industry information and institutional content in a clear visual sequence."],
    ["Prudem Química: design para redes sociais, por Igor Carvalho", "Prudem Química: social media design, by Igor Carvalho"],
    ["Min Obras — Design para redes sociais | Igor Carvalho", "Min Obras — Social media design | Igor Carvalho"],
    ["Design para redes sociais da Min Obras, de construção civil: orçamento, cronograma e sistemas construtivos em posts e carrosséis diretos.", "Social media design for Min Obras, a construction company: budgets, schedules and building systems in direct posts and carousels."],
    ["Min Obras: design para redes sociais, por Igor Carvalho", "Min Obras: social media design, by Igor Carvalho"],
    ["GM Imobiliária — Design para redes sociais | Igor Carvalho", "GM Imobiliária — Social media design | Igor Carvalho"],
    ["Design para redes sociais da GM Imobiliária: imóveis, dicas de compra e conteúdos institucionais em feed, carrosséis e stories.", "Social media design for GM Imobiliária: properties, buying tips and institutional content in feed, carousels and stories."],
    ["GM Imobiliária: design para redes sociais, por Igor Carvalho", "GM Imobiliária: social media design, by Igor Carvalho"],
    ["Burgaria Raiz — Identidade visual e embalagens | Igor Carvalho", "Burgaria Raiz — Visual identity and packaging | Igor Carvalho"],
    ["Identidade visual e embalagens da Burgaria Raiz, hamburgueria: sacolas, caixas e papéis de embrulho em preto, vermelho e creme.", "Visual identity and packaging for Burgaria Raiz, a burger joint: bags, boxes and wrapping paper in black, red and cream."],
    ["Burgaria Raiz: identidade visual e embalagens, por Igor Carvalho", "Burgaria Raiz: visual identity and packaging, by Igor Carvalho"],
    ["Igor Carvalho: marcas, sites e ideias que funcionam", "Igor Carvalho: brands, websites and ideas that work"],
    /* index.ht */
    /* comum */
    ["Seções", "Sections"],
    ["Projetos", "Projects"],
    ["Serviços", "Services"],
    ["Sobre", "About"],
    ["Contato", "Contact"],
    ["Menu", "Menu"],
    ["Fechar", "Close"],
    ["Abrir menu", "Open menu"],
    ["Menu principal", "Main menu"],
    ["Agenda aberta", "Open for projects"],
    /* index.ht */
    ["Design pensado com estratégia para marcas, websites, redes sociais e impressos.", "Design crafted with strategy for brands, websites, social media and print."],
    ["para", "for"],
    ["identidade em cada ponto de contato, para", "identity at every touchpoint, to be"],
    ["ser reconhecida à primeira vista.", "recognized at first glance."],
    ["Iniciar um projeto", "Start a project"],
    ["Deslize para ver mais", "Swipe to see more"],
    ["Role para ver mais", "Scroll to see more"],
    ["Ver projeto Serenia Aromas", "View project Serenia Aromas"],
    ["Identidade Visual", "Visual Identity"],
    ["Ver projeto Lopes ARQ", "View project Lopes ARQ"],
    ["Identidade Visual, Landing Page", "Visual Identity, Landing Page"],
    ["Ver projeto Algum Criativo", "View project Algum Criativo"],
    ["Ver projeto PROP", "View project PROP"],
    /* comum */
    ["Design para Redes Sociais", "Social Media Design"],
    /* index.ht */
    ["Ver projeto Dani Ferri", "View project Dani Ferri"],
    ["Ver projeto Botigelli Oftalmologia", "View project Botigelli Oftalmologia"],
    ["Ver projeto Yuri Otani", "View project Yuri Otani"],
    ["Ver projeto Spa Nuna", "View project Spa Nuna"],
    ["Ver projeto Prudem Química", "View project Prudem Química"],
    ["Ver projeto Min Obras", "View project Min Obras"],
    ["Ver projeto GM Imobiliária", "View project GM Imobiliária"],
    ["Ver projeto Burgaria Raiz", "View project Burgaria Raiz"],
    ["Identidade Visual, Embalagens", "Visual Identity, Packaging"],
    ["Tem um projeto em mente?", "Have a project in mind?"],
    ["Agendar conversa", "Book a call"],
    ["Identidade visual", "Visual identity"],
    ["Serviço 01", "Service 01"],
    ["Entregáveis", "Deliverables"],
    ["Logo e variações em arquivos vetoriais", "Logo and variations in vector files"],
    ["Manual de marca com regras de aplicação", "Brand manual with application rules"],
    ["Paleta de cores e tipografia definidas", "Color palette and typography defined"],
    ["Estruturação de perfil", "Profile setup"],
    ["Serviço 02", "Service 02"],
    ["Bio e nome do perfil otimizados", "Optimized bio and profile name"],
    ["Capas de destaques personalizadas", "Custom highlight covers"],
    ["Gestão de redes sociais", "Social media management"],
    ["Serviço 03", "Service 03"],
    ["Calendário editorial mensal", "Monthly editorial calendar"],
    ["Posts, carrosséis e stories prontos", "Ready-to-publish posts, carousels and stories"],
    ["Publicação nos horários planejados", "Publishing at the planned times"],
    ["Sites e landing page", "Websites & landing pages"],
    ["Serviço 04", "Service 04"],
    ["Uma presença online objetiva, pensada para converter visitas em contatos.", "A focused online presence, designed to turn visits into inquiries."],
    ["Página publicada, rápida e responsiva", "Published, fast and responsive page"],
    ["Botões de contato e formulário integrados", "Contact buttons and built-in form"],
    ["Arquivos do site prontos para hospedagem", "Site files ready for hosting"],
    ["Edição de vídeos", "Video editing"],
    ["Serviço 05", "Service 05"],
    ["Vídeos curtos pensados para prender a atenção e reforçar a marca nas redes.", "Short videos designed to hold attention and strengthen the brand on social media."],
    ["Legendas, trilha e ritmo de corte", "Captions, soundtrack and editing pace"],
    ["Capas para cada vídeo", "Covers for each video"],
    ["Materiais impressos", "Printed materials"],
    ["Serviço 06", "Service 06"],
    ["Artes finais em PDF prontas para a gráfica", "Final artwork in print-ready PDF"],
    ["Orientação de papel e acabamento", "Paper and finishing guidance"],
    ["Do conceito à peça final, com a mesma identidade.", "From concept to final piece, with the same identity."],
    ["Designer e publicitário", "Designer and advertising professional"],
    ["O que faço", "What I do"],
    ["Trabalho com identidade visual, campanhas, redes sociais, sites, edição de vídeo e também com todo tipo de material impresso.", "I work with visual identity, campaigns, social media, websites, video editing and all kinds of printed material."],
    ["Trajetória", "Background"],
    ["Já atuei em agências e também em freelances de vários setores, e nessa trajetória aprendi a unir estética, função e estratégia.", "I’ve worked at agencies and as a freelancer across many industries, and along the way I learned to combine aesthetics, function and strategy."],
    ["Ir para o contato", "Go to contact"],
    ["Conte o que você precisa e eu respondo por e-mail. Se preferir, chame no WhatsApp.", "Tell me what you need and I’ll reply by email. If you prefer, message me on WhatsApp."],
    ["Nome", "Name"],
    ["E-mail", "Email"],
    ["Serviço", "Service"],
    ["Selecione os serviços", "Select services"],
    ["Identidade", "Identity"],
    ["Perfil", "Profile"],
    ["Redes sociais", "Social media"],
    ["Sites", "Websites"],
    ["Vídeos", "Videos"],
    ["Impressos", "Print"],
    ["Ainda não sei", "Not sure yet"],
    ["Escolha quantos serviços quiser para montar um combo.", "Choose as many services as you like to build a combo."],
    ["Aplicar", "Apply"],
    ["Mensagem", "Message"],
    ["Enviar mensagem", "Send message"],
    ["Copiar", "Copy"],
    /* comum */
    ["Identidades visuais, projetos digitais e soluções criativas que movem a sua marca.", "Visual identities, digital projects and creative solutions that move your brand."],
    ["Links rápidos", "Quick links"],
    ["Início", "Home"],
    ["Fale comigo", "Get in touch"],
    ["Me siga", "Follow me"],
    ["© 2026 Igor Carvalho. Todos os direitos reservados.", "© 2026 Igor Carvalho. All rights reserved."],
    ["Voltar ao topo", "Back to top"],
    /* index.ht */
    ["E-mail copiado", "Email copied"],
    /* algum-cr */
    /* comum */
    ["Voltar", "Back"],
    ["Informações do projeto", "Project information"],
    ["Cliente", "Client"],
    ["Segmento", "Industry"],
    /* algum-cr */
    ["Design e criatividade", "Design and creativity"],
    /* comum */
    ["Sobre o projeto", "About the project"],
    /* algum-cr */
    ["“Algum Criativo” é um estúdio de design que transcende o convencional, fundamentado na premissa de que cada projeto é uma oportunidade de criar algo único e impactante. Mais do que uma agência, é um espaço onde ideias ganham vida e visões se tornam realidade.", "“Algum Criativo” is a design studio that goes beyond the conventional, built on the premise that every project is an opportunity to create something unique and impactful. More than an agency, it is a space where ideas come to life and visions become reality."],
    ["Seu logo distintivo, com a letra “A” reinventada e uma estrela cintilante, simboliza um portal para a imaginação e o nascimento das melhores ideias. Com uma gama diversificada de serviços, “Algum Criativo” não se limita a atender clientes; eleva suas expectativas. Especializado em identidades visuais, o estúdio trata cada projeto com cuidado meticuloso, desde a concepção até a execução.", "Its distinctive logo, with a reinvented letter “A” and a sparkling star, symbolizes a portal to the imagination and the birth of the best ideas. With a diverse range of services, “Algum Criativo” doesn’t just serve clients; it raises their expectations. Specialized in visual identities, the studio treats each project with meticulous care, from conception to execution."],
    ["Bento grid, várias aplicações do logo Algum Criativo", "Bento grid with several applications of the Algum Criativo logo"],
    /* comum */
    ["Solução", "Solution"],
    /* algum-cr */
    ["A identidade parte do “A” reinventado e da estrela de quatro pontas, símbolos que representam um portal para a imaginação e para novas ideias.", "The identity starts from the reinvented “A” and the four-pointed star, symbols that represent a portal to the imagination and to new ideas."],
    ["Formas geométricas, contrastes de cor e aplicações expressivas levam esse conceito aos materiais impressos, aos objetos da marca e ao ambiente digital.", "Geometric shapes, color contrasts and expressive applications carry this concept into printed materials, brand objects and the digital environment."],
    ["Animação do logotipo Algum Criativo", "Algum Criativo logo animation"],
    ["Cartão de visita do Algum Criativo", "Algum Criativo business card"],
    ["Letreiro com o logo Algum Criativo sobre bloco de concreto", "Sign with the Algum Criativo logo on a concrete block"],
    ["Monitor de computador antigo exibindo o símbolo da marca em tela vermelha", "Old computer monitor displaying the brand symbol on a red screen"],
    ["Fita adesiva preta com estrelas e flores da identidade visual", "Black tape with stars and flowers from the visual identity"],
    ["Chaveiro preto com o nome Algum Criativo sobre fundo verde-menta", "Black keychain with the name Algum Criativo on a mint-green background"],
    ["Construção geométrica do símbolo da marca em vermelho", "Geometric construction of the brand symbol in red"],
    ["Slogan \"Alguma coisa criativa.\" em branco sobre fundo preto", "Slogan \"Alguma coisa criativa.\" in white on a black background"],
    ["Três cartões da marca: bege quadriculado, vermelho com o símbolo e verde-menta com texto circular", "Three brand cards: beige checkered, red with the symbol and mint green with circular text"],
    ["Elemento gráfico vermelho com estrela de quatro pontas sobre fundo preto", "Red graphic element with a four-pointed star on a black background"],
    ["Logotipo Algum Criativo em bege sobre fundo verde-menta", "Algum Criativo logotype in beige on a mint-green background"],
    ["Símbolo vermelho da marca sobre fundo bege", "Red brand symbol on a beige background"],
    ["Logotipo Algum Criativo em bege sobre fundo vermelho", "Algum Criativo logotype in beige on a red background"],
    /* comum */
    ["Conversar no WhatsApp", "Chat on WhatsApp"],
    ["Navegar entre projetos", "Browse projects"],
    ["Projeto anterior", "Previous project"],
    ["Próximo projeto", "Next project"],
    /* botigell */
    ["Saúde ocular", "Eye health"],
    /* comum */
    ["Informação", "Information"],
    ["Projeto desenvolvido através da agência Luz Própria.", "Project developed through the agency Luz Própria."],
    /* botigell */
    ["A comunicação do perfil aproxima a oftalmologia do dia a dia dos pacientes, com conteúdos diretos sobre cuidados e procedimentos.", "The profile’s communication brings ophthalmology closer to patients’ everyday lives, with direct content about care and procedures."],
    ["As publicações e os carrosséis apresentam temas como cirurgias e etapas de atendimento, organizando as informações em formatos claros e fáceis de acompanhar.", "Posts and carousels present topics such as surgeries and stages of care, organizing the information in clear, easy-to-follow formats."],
    ["Foto de perfil de @botigelli", "Profile picture of @botigelli"],
    ["Médico Oftalmológico", "Ophthalmologist"],
    ["Cada cirurgia que eu realizo para cuidar da sua visão", "Every surgery I perform to take care of your vision"],
    ["Post: Cada cirurgia que eu realizo para cuidar da sua visão", "Post: Every surgery I perform to take care of your vision"],
    ["Cirurgias que realizo para cuidar da sua visão", "Surgeries I perform to take care of your vision"],
    /* comum */
    ["Carrossel, slide 1", "Carousel, slide 1"],
    ["Carrossel, slide 2", "Carousel, slide 2"],
    ["Carrossel, slide 3", "Carousel, slide 3"],
    ["Carrossel, slide 4", "Carousel, slide 4"],
    ["Carrossel, slide 5", "Carousel, slide 5"],
    /* botigell */
    ["Carrossel, slide 6", "Carousel, slide 6"],
    ["Etapas da sua primeira consulta até a cirurgia", "Steps from your first appointment to surgery"],
    ["Descreva o post", "Describe the post"],
    /* dani-fer */
    ["Marketing para delivery", "Marketing for delivery"],
    ["A comunicação do perfil foi pensada para falar com empreendedores do delivery em um tom direto e motivador.", "The profile’s communication was designed to speak to delivery entrepreneurs in a direct, motivating tone."],
    ["As publicações e os carrosséis abordam desafios do setor e oportunidades para melhorar pedidos e resultados, alternando mensagens de impacto com conteúdo informativo.", "Posts and carousels address the sector’s challenges and opportunities to improve orders and results, alternating high-impact messages with informative content."],
    ["Foto de perfil de @daniferri", "Profile picture of @daniferri"],
    ["Estrategista em Delivery", "Delivery Strategist"],
    ["Você merece mais do que 3 pedidos por dia no iFood", "You deserve more than 3 orders a day on iFood"],
    ["Post: Você merece mais do que 3 pedidos por dia no iFood", "Post: You deserve more than 3 orders a day on iFood"],
    ["Minha história com o delivery começou dentro do iFood", "My story with delivery started inside iFood"],
    ["Seu delivery não sai do lugar?", "Is your delivery business stuck?"],
    ["Post: Seu delivery não sai do lugar?", "Post: Is your delivery business stuck?"],
    ["A verdade sobre o delivery...", "The truth about delivery..."],
    ["Post: A verdade sobre o delivery...", "Post: The truth about delivery..."],
    ["Transforme seu delivery em lucro real", "Turn your delivery into real profit"],
    /* gm-imobi */
    ["Mercado imobiliário", "Real estate market"],
    ["A presença da GM no Instagram apresenta imóveis, informações para quem busca um novo lar e conteúdos institucionais da imobiliária.", "GM’s Instagram presence showcases properties, information for those looking for a new home, and the agency’s institutional content."],
    ["Posts e carrosséis organizam temas como condomínios, compra de imóveis e oportunidades, mantendo uma comunicação clara ao longo do feed.", "Posts and carousels organize topics such as gated communities, buying property and opportunities, keeping communication clear across the feed."],
    ["Foto de perfil de @gmimobiliaria", "Profile picture of @gmimobiliaria"],
    ["Imóveis de Alto Padrão", "High-End Real Estate"],
    ["Antes de adquirir o seu futuro lar, pense nisso…", "Before buying your future home, think about this…"],
    ["Post: Antes de adquirir o seu futuro lar, pense nisso…", "Post: Before buying your future home, think about this…"],
    ["3 condomínios fechados com alta segurança em Presidente Prudente", "3 gated communities with high security in Presidente Prudente"],
    ["Post: 3 condomínios fechados com alta segurança em Presidente Prudente", "Post: 3 gated communities with high security in Presidente Prudente"],
    ["Proporcione à sua família o estilo de vida que ela merece!", "Give your family the lifestyle it deserves!"],
    ["Para a sua conquista, conte com a nossa expertise", "For your achievement, count on our expertise"],
    ["Post: Para a sua conquista, conte com a nossa expertise", "Post: For your achievement, count on our expertise"],
    ["Imóvel na planta: mais vantajoso do que você imagina", "Off-plan property: more advantageous than you think"],
    ["Apartamentos de alto padrão por até R$ 1.200.000", "High-end apartments for up to R$ 1,200,000"],
    ["Vaga aberta para corretor de imóveis", "Job opening for real estate agent"],
    ["Post: Vaga aberta para corretor de imóveis", "Post: Job opening for real estate agent"],
    ["Feliz Ano Novo", "Happy New Year"],
    ["Post: Feliz Ano Novo", "Post: Happy New Year"],
    /* lopes-ar */
    ["Arquitetura, Interiores", "Architecture, Interiors"],
    ["“LOPESARQ” é um estúdio de arquitetura que transforma a relação entre solidez, funcionalidade e beleza em espaços contemporâneos. Sua identidade visual traduz esses princípios em uma marca clara, geométrica e atemporal.", "“LOPESARQ” is an architecture studio that transforms the relationship between solidity, functionality and beauty into contemporary spaces. Its visual identity translates these principles into a clear, geometric and timeless brand."],
    ["Animação do logotipo da Lopes ARQ", "Lopes ARQ logo animation"],
    ["Aplicações da identidade Lopes ARQ em painéis de fachada", "Lopes ARQ identity applied to facade panels"],
    ["O projeto parte da Tríade Vitruviana — Firmitas, Utilitas e Venustas — e de referências da Bauhaus para conectar a identidade ao universo da arquitetura.", "The project starts from the Vitruvian Triad — Firmitas, Utilitas and Venustas — and from Bauhaus references to connect the identity to the world of architecture."],
    ["Símbolo", "Symbol"],
    ["O símbolo nasce do desenho de “Lo”: o “O” vazado cria uma estrutura geométrica, enquanto os recortes inspirados em molduras clássicas acrescentam caráter ao “L”. A composição reúne três ideias centrais:", "The symbol is born from the drawing of “Lo”: the hollowed “O” creates a geometric structure, while cutouts inspired by classical moldings add character to the “L”. The composition brings together three central ideas:"],
    ["Solidez e estrutura", "Solidity and structure"],
    ["Equilíbrio entre forma e função", "Balance between form and function"],
    ["Elegância com intenção", "Elegance with intention"],
    ["Sistema Visual", "Visual System"],
    ["A geometria se desdobra em composições e elementos gráficos que mantêm a identidade reconhecível em diferentes aplicações, de materiais digitais a impressos.", "The geometry unfolds into compositions and graphic elements that keep the identity recognizable across different applications, from digital to printed materials."],
    ["Cartão de visita verde da Lopes ARQ sobre couro marrom, em enquadramento horizontal", "Green Lopes ARQ business card on brown leather, in horizontal framing"],
    ["Fachada com painel verde-escuro e identidade visual da Lopes ARQ", "Facade with dark green panel and Lopes ARQ visual identity"],
    ["Símbolo da Lopes ARQ aplicado em uma peça circular verde-escura", "Lopes ARQ symbol applied to a dark green circular piece"],
    ["Construção geométrica do símbolo da Lopes ARQ sobre fundo verde-escuro", "Geometric construction of the Lopes ARQ symbol on a dark green background"],
    ["Paleta de cores da Lopes ARQ com códigos CMYK, RGB e hexadecimais", "Lopes ARQ color palette with CMYK, RGB and hexadecimal codes"],
    ["Composições de posts para redes sociais da Lopes ARQ", "Social media post layouts for Lopes ARQ"],
    ["Símbolo da Lopes ARQ sobre uma sala de estar em tons de bege", "Lopes ARQ symbol over a beige-toned living room"],
    /* min-obra */
    ["Construção civil", "Civil construction"],
    ["O conteúdo transforma dúvidas comuns sobre construção em publicações diretas para quem está planejando uma obra.", "The content turns common construction questions into direct posts for people planning a build."],
    ["O feed percorre assuntos como orçamento, cronograma, sistemas construtivos e resultados, alternando orientações, comparações e exemplos visuais.", "The feed covers topics such as budget, schedule, building systems and results, alternating guidance, comparisons and visual examples."],
    ["Foto de perfil de @minobras", "Profile picture of @minobras"],
    ["Gerenciamento de Obras", "Construction Management"],
    ["Problemas na obra não se resolvem sozinhos", "Construction problems don’t solve themselves"],
    ["Post: Problemas na obra não se resolvem sozinhos", "Post: Construction problems don’t solve themselves"],
    ["Esses são os valores por trás da sua obra", "These are the values behind your construction"],
    ["O sucesso da obra começa antes do seu início", "Construction success starts before it begins"],
    ["Post: O sucesso da obra começa antes do seu início", "Post: Construction success starts before it begins"],
    ["Sua obra com orçamento e cronograma bem definidos", "Your construction with a well-defined budget and schedule"],
    ["Post: Sua obra com orçamento e cronograma bem definidos", "Post: Your construction with a well-defined budget and schedule"],
    ["Light Steel Frame vs Alvenaria", "Light Steel Frame vs Masonry"],
    ["Post: Light Steel Frame vs Alvenaria", "Post: Light Steel Frame vs Masonry"],
    ["Antes & Depois", "Before & After"],
    ["Post: Antes & Depois", "Post: Before & After"],
    /* prop.htm */
    ["Desenvolvimento pessoal e produtividade", "Personal development and productivity"],
    ["A comunicação explora produtividade e desenvolvimento pessoal por meio de mensagens diretas e conceitos visuais marcantes.", "The communication explores productivity and personal development through direct messages and striking visual concepts."],
    ["Posts e carrosséis abordam temas como tempo, planejamento e progresso, mantendo uma linguagem coesa e fácil de reconhecer no feed.", "Posts and carousels cover topics such as time, planning and progress, keeping a cohesive language that is easy to recognize in the feed."],
    ["Foto de perfil de @prop.br", "Profile picture of @prop.br"],
    ["Assessoria Empresarial", "Business Consulting"],
    ["Chega de soluções genéricas", "Enough with generic solutions"],
    ["Post: Chega de soluções genéricas", "Post: Enough with generic solutions"],
    ["O tempo é um recurso limitado", "Time is a limited resource"],
    ["Post: O tempo é um recurso limitado", "Post: Time is a limited resource"],
    ["Não confunda estabilidade com progresso", "Don’t confuse stability with progress"],
    ["Carrossel, slide 1 de 4", "Carousel, slide 1 of 4"],
    ["Carrossel, slide 2 de 4", "Carousel, slide 2 of 4"],
    ["Carrossel, slide 3 de 4", "Carousel, slide 3 of 4"],
    ["Carrossel, slide 4 de 4", "Carousel, slide 4 of 4"],
    ["Carrossel, slide 1 de 3", "Carousel, slide 1 of 3"],
    ["Carrossel, slide 2 de 3", "Carousel, slide 2 of 3"],
    ["Carrossel, slide 3 de 3", "Carousel, slide 3 of 3"],
    ["Uma mentalidade positiva", "A positive mindset"],
    ["Post: Uma mentalidade positiva", "Post: A positive mindset"],
    ["É falta de planejamento", "It’s a lack of planning"],
    ["Post: É falta de planejamento", "Post: It’s a lack of planning"],
        /* yuri-ota */
    ["Cirurgia plástica e estética", "Plastic and aesthetic surgery"],
    ["A comunicação do perfil posiciona o Dr. Yuri Otani como um cirurgião próximo e transparente, com conteúdos que esclarecem dúvidas sobre procedimentos e cuidados.", "The profile’s communication positions Dr. Yuri Otani as an approachable, transparent surgeon, with content that answers questions about procedures and care."],
    ["Posts, carrosséis e stories alternam o rosto do médico, perguntas reais dos pacientes e fundos claros com detalhes dourados, em uma linguagem elegante e direta que gera confiança antes mesmo da consulta.", "Posts, carousels and stories alternate the doctor’s face, real patient questions and light backgrounds with golden details, in an elegant, direct language that builds trust before the first appointment."],
    ["Foto de perfil de @dr.yuriotani", "Profile picture of @dr.yuriotani"],
    ["Fiz lipo… e agora? Minha pele vai ficar flácida?", "I had lipo… now what? Will my skin sag?"],
    ["Post: Fiz lipo… e agora? Minha pele vai ficar flácida?", "Post: I had lipo… now what? Will my skin sag?"],
    ["Cintura da Barbie: o segredo para uma silhueta mais definida", "Barbie waist: the secret to a more defined silhouette"],
    ["Post: Cintura da Barbie: o segredo para uma silhueta mais definida", "Post: Barbie waist: the secret to a more defined silhouette"],
    ["Não adianta escolher o melhor cirurgião se você não der o melhor de si também", "There’s no point choosing the best surgeon if you don’t give your best too"],
    ["Outono e inverno: a época perfeita pra cuidar de você", "Autumn and winter: the perfect time to take care of yourself"],
    ["Post: Outono e inverno: a época perfeita pra cuidar de você", "Post: Autumn and winter: the perfect time to take care of yourself"],
    ["Quantas vezes você se olhou no espelho… e não se reconheceu?", "How many times have you looked in the mirror… and not recognized yourself?"],
    ["Post: Quantas vezes você se olhou no espelho… e não se reconheceu?", "Post: How many times have you looked in the mirror… and not recognized yourself?"],
    ["Se o último verão não foi como você sonhava, o próximo pode superar suas expectativas", "If last summer wasn’t what you dreamed of, the next one can exceed your expectations"],
    ["Post: Se o último verão não foi como você sonhava, o próximo pode superar suas expectativas", "Post: If last summer wasn’t what you dreamed of, the next one can exceed your expectations"],
    /* spa-nuna */
    ["Spa e cuidados com o cabelo", "Spa and hair care"],
    ["A comunicação do perfil traduz o clima acolhedor do Spa Nuna, convidando as pessoas a pausar e se cuidar com imagens quentes e textos leves.", "The profile’s communication conveys the welcoming mood of Spa Nuna, inviting people to pause and take care of themselves with warm images and light texts."],
    ["Posts e stories combinam fotografias em tons terrosos, datas comemorativas, informações de atendimento e perguntas sobre cabelo e couro cabeludo, sempre com a marca presente de forma discreta.", "Posts and stories combine earth-toned photography, commemorative dates, service information and questions about hair and scalp, always with the brand present in a discreet way."],
    ["Foto de perfil de @spanuna", "Profile picture of @spanuna"],
    ["Dia Mundial da Saúde Mental: convidamos você a pausar", "World Mental Health Day: we invite you to pause"],
    ["Post: Dia Mundial da Saúde Mental: convidamos você a pausar", "Post: World Mental Health Day: we invite you to pause"],
    ["Cada parte de você merece cuidado", "Every part of you deserves care"],
    ["Post: Cada parte de você merece cuidado", "Post: Every part of you deserves care"],
    ["Agende sua experiência no Nuna", "Book your experience at Nuna"],
    ["Post: Agende sua experiência no Nuna", "Post: Book your experience at Nuna"],
    ["A insatisfação com seu cabelo tem te deixado pra baixo?", "Has dissatisfaction with your hair been bringing you down?"],
    ["Post: A insatisfação com seu cabelo tem te deixado pra baixo?", "Post: Has dissatisfaction with your hair been bringing you down?"],
    ["O Spa Nuna chegou!", "Spa Nuna has arrived!"],
    ["Post: O Spa Nuna chegou!", "Post: Spa Nuna has arrived!"],
    ["Por que o couro cabeludo também precisa de skincare?", "Why does your scalp need skincare too?"],
    ["Post: Por que o couro cabeludo também precisa de skincare?", "Post: Why does your scalp need skincare too?"],
    /* luciana-b */
    ["Arquitetura e interiores", "Architecture and interiors"],
    ["A comunicação do perfil apresenta os projetos de Luciana Bernardes por meio de fotografias dos ambientes, destacando o cuidado com cada detalhe, do conceito à entrega.", "The profile’s communication presents Luciana Bernardes’s projects through photographs of the spaces, highlighting care for every detail, from concept to delivery."],
    ["Posts, carrossel e stories combinam imagens de alto padrão, listas de diferenciais de cada projeto e datas comemorativas, em um visual limpo que usa o laranja como cor de destaque.", "Posts, carousel and stories combine high-end imagery, lists of each project’s highlights and commemorative dates, in a clean look that uses orange as the accent color."],
    ["Foto de perfil de @lucianabernardesarq", "Profile picture of @lucianabernardesarq"],
    ["Sua casa deve contar sua história", "Your home should tell your story"],
    ["Arquitetura para Saúde: funcionalidade, segurança e acolhimento para o seu consultório ou clínica", "Architecture for Health: functionality, safety and warmth for your practice or clinic"],
    ["Post: Arquitetura para Saúde: funcionalidade, segurança e acolhimento para o seu consultório ou clínica", "Post: Architecture for Health: functionality, safety and warmth for your practice or clinic"],
    ["Post: Sua casa deve contar sua história", "Post: Your home should tell your story"],
    ["Você não precisa lidar com tudo sozinho", "You don’t have to deal with everything alone"],
    ["Post: Você não precisa lidar com tudo sozinho", "Post: You don’t have to deal with everything alone"],
    ["Essa casa parece sua? Descubra o segredo de um projeto sem estresse", "Does this house look like yours? Discover the secret to a stress-free project"],
    ["Post: Essa casa parece sua? Descubra o segredo de um projeto sem estresse", "Post: Does this house look like yours? Discover the secret to a stress-free project"],
    ["Casa Fajardo: os detalhes que transformam um projeto em uma experiência única", "Casa Fajardo: the details that turn a project into a unique experience"],
    ["Post: Casa Fajardo: os detalhes que transformam um projeto em uma experiência única", "Post: Casa Fajardo: the details that turn a project into a unique experience"],
    ["O que aprendi sobre decoração trabalhando com imóveis de luxo", "What I learned about decoration working with luxury real estate"],
    ["Post: O que aprendi sobre decoração trabalhando com imóveis de luxo", "Post: What I learned about decoration working with luxury real estate"],
/* prudem.h */
    ["Indústria química", "Chemical industry"],
    ["A comunicação digital da Prudem combina apresentação de produtos, informações do setor químico e conteúdos institucionais.", "Prudem’s digital communication combines product presentations, chemical industry information and institutional content."],
    ["Posts e carrosséis organizam temas técnicos e avisos sobre autenticidade em uma sequência visual clara para o perfil da marca.", "Posts and carousels organize technical topics and authenticity warnings in a clear visual sequence for the brand’s profile."],
    ["Foto de perfil de @prudem", "Profile picture of @prudem"],
    ["Química Industrial", "Industrial Chemistry"],
    ["Desengraxante hidrossolúvel de baixa espuma", "Low-foam water-soluble degreaser"],
    ["Post: Desengraxante hidrossolúvel de baixa espuma", "Post: Low-foam water-soluble degreaser"],
    ["Mais de 42 anos de inteligência química aplicada", "Over 42 years of applied chemical intelligence"],
    ["Cuidado com imitações… Remocil só existe um", "Beware of imitations… there is only one Remocil"],
    ["Post: Cuidado com imitações… Remocil só existe um", "Post: Beware of imitations… there is only one Remocil"],
    ["Remocil: só existe um", "Remocil: there is only one"],
    ["Post: Remocil: só existe um", "Post: Remocil: there is only one"],
    ["Remocil 270: a revolução na pavimentação", "Remocil 270: the revolution in paving"],
    ["Post: Remocil 270: a revolução na pavimentação", "Post: Remocil 270: the revolution in paving"],
    /* serenia. */
    ["Velas e fragrâncias para casa", "Candles and home fragrances"],
    ["A Serenia Aromas é uma marca de velas aromáticas e perfumes para casa que convida os clientes a uma experiência sensorial única, onde cada fragrância é uma porta para um universo de tranquilidade e reflexão. Inspirada nos conceitos de portais, mosaicos e a luz do sol, a identidade visual da Serenia evoca a ideia de atravessar um limiar para um estado de serenidade e bem-estar. Para o logotipo, trabalhamos com linhas finas e formas geométricas que simbolizam um portal, enquanto a paleta de cores combina tons profundos e suaves para representar elegância e introspecção. A tipografia mistura modernidade e fluidez, refletindo o espírito de leveza e harmonia da marca. Cada vela e perfume não apenas complementa um ambiente, mas também transforma o espaço, criando um refúgio sensorial que permite ao usuário imergir em diferentes universos emocionais.", "Serenia Aromas is a brand of scented candles and home fragrances that invites customers into a unique sensory experience, where each fragrance is a doorway to a universe of tranquility and reflection. Inspired by the concepts of portals, mosaics and sunlight, Serenia’s visual identity evokes the idea of crossing a threshold into a state of serenity and well-being. For the logotype, we worked with thin lines and geometric shapes that symbolize a portal, while the color palette combines deep and soft tones to represent elegance and introspection. The typography mixes modernity and fluidity, reflecting the brand’s spirit of lightness and harmony. Each candle and fragrance not only complements a space, but also transforms it, creating a sensory refuge that lets the user immerse themselves in different emotional universes."],
    ["Vela aromática Flor de Cerejeira entre flores de cerejeira", "Cherry Blossom scented candle among cherry blossoms"],
    ["O sistema visual traduz a proposta sensorial da marca por meio de um símbolo que remete a portais, mosaicos e à luz do sol.", "The visual system translates the brand’s sensory proposition through a symbol that evokes portals, mosaics and sunlight."],
    ["A combinação de cores profundas e suaves, linhas geométricas e tipografia fluida se estende dos rótulos às peças digitais e acompanha diferentes fragrâncias.", "The combination of deep and soft colors, geometric lines and fluid typography extends from labels to digital pieces and accompanies the different fragrances."],
    ["Animação do logotipo Serenia Aromas", "Serenia Aromas logo animation"],
    ["Post para redes sociais da Serenia", "Social media post for Serenia"],
    ["Post com padrão geométrico da Serenia", "Post with geometric pattern for Serenia"],
    ["Velas aromáticas da Serenia com rótulos da identidade visual", "Serenia scented candles with labels from the visual identity"],
    ["Padrão gráfico geométrico da Serenia", "Serenia geometric graphic pattern"],
    ["Logotipo da Serenia em bege sobre fundo azul-petróleo", "Serenia logotype in beige on a petrol-blue background"],
    ["Cartões de visita da Serenia", "Serenia business cards"],
    ["Versões do logotipo da Serenia Aromas", "Serenia Aromas logo versions"],
    ["Potes de velas aromáticas Serenia com rótulos Lavanda Francesa, Flor de Cerejeira, Frutas Vermelhas, Limão Siciliano e Âmbar", "Serenia candle jars with labels French Lavender, Cherry Blossom, Red Berries, Sicilian Lemon and Amber"],
    ["Aba de navegador Serenia Aromas - Loja Oficial", "Serenia Aromas browser tab - Official Store"],
    ["Símbolo da Serenia sobre fundo escuro", "Serenia symbol on a dark background"],
    /* burgaria */
    ["Alimentação, Hamburgueria", "Food, Burger joint"],
    ["A Burgaria Raiz é uma hamburgueria que defende o hambúrguer sem modinha: simples, honesto e feito com cuidado, do pão à carne. A marca nasceu para traduzir essa postura em uma identidade direta, cheia de personalidade e fácil de reconhecer.", "Burgaria Raiz is a burger joint that stands for burgers without the fads: simple, honest and made with care, from the bun to the beef. The brand was created to translate that attitude into a direct identity, full of personality and easy to recognize."],
    ["O logotipo combina letras de traço marcante com um hambúrguer em destaque, em uma paleta de preto, vermelho e creme que une o clima de balcão tradicional à força de uma marca contemporânea.", "The logo combines boldly drawn lettering with a burger front and center, in a black, red and cream palette that blends the feel of a traditional counter with the strength of a contemporary brand."],
    ["Sacola de papel preta da Burgaria Raiz segurada por uma mão, sobre fundo vermelho", "Black Burgaria Raiz paper bag held in one hand against a red background"],
    ["A identidade parte da ideia de raiz: um hambúrguer feito do jeito certo, com personalidade própria e uma linguagem direta, sem exageros.", "The identity starts from the idea of roots: a burger made the right way, with its own personality and a direct language, without excess."],
    ["Letras de traço marcante, grafismo vermelho e frases curtas como “Raiz, do pão à carne” e “Burguer raiz de verdade” levam o conceito às sacolas, caixas e papéis de embrulho, criando uma marca reconhecível a cada pedido.", "Boldly drawn lettering, a red graphic mark and short phrases like “Raiz, do pão à carne” and “Burguer raiz de verdade” carry the concept onto bags, boxes and wrapping paper, creating a brand that is recognizable with every order."],
    ["Hambúrguer sobre papel de embrulho com o logotipo da marca ao lado da frase “Tem coisa boa demais pra você deixar passar”", "Burger on wrapping paper with the brand logo, next to the phrase “Tem coisa boa demais pra você deixar passar”"],
    ["Embalagem de hambúrguer preta e laranja da Burgaria Raiz sobre bancada bege, em frente a azulejos terracota", "Black and orange Burgaria Raiz burger box on a beige counter, in front of terracotta tiles"],
    ["Mão segurando um hambúrguer sobre papel de embrulho com o logotipo da Burgaria Raiz repetido", "Hand holding a burger on wrapping paper with the Burgaria Raiz logo repeated"],
    ["Papel de bandeja com o padrão do logotipo da Burgaria Raiz apoiado em uma bandeja bege, sobre fundo vermelho", "Tray liner with the Burgaria Raiz logo pattern resting on a beige tray, against a red background"],
    /* script */
    ["Fechar menu", "Close menu"],
    ["marcas.", "brands."],
    ["websites.", "websites."],
    ["redes sociais.", "social media."],
    ["impressos.", "print."],
    ["Copiado!", "Copied!"],
    ["Preencha os campos em destaque.", "Please fill in the highlighted fields."],
    ["Escolha pelo menos um serviço.", "Choose at least one service."],
    ["Confira se o e-mail está certo.", "Please check that the email is correct."],
    ["Abri o seu app de e-mail com a mensagem pronta. É só enviar.", "I opened your email app with the message ready. Just hit send."],
    ["Enviando…", "Sending…"],
    ["Mensagem enviada.", "Message sent."],
    ["Vou responder no e-mail que você informou.", "I’ll reply to the email you provided."],
    ["Não consegui enviar agora. Tente de novo ou escreva para", "Couldn’t send it right now. Try again or write to"],
    ["Ver stories de", "View stories from"],
    ["Abrir post", "Open post"],
    ["Post anterior", "Previous post"],
    ["Próximo post", "Next post"],
    ["Fechar ✕", "Close ✕"],
    ["Slide anterior", "Previous slide"],
    ["Próximo slide", "Next slide"],
    ["Story anterior", "Previous story"],
    ["Próximo story", "Next story"],
    ["Retomar", "Resume"],
    ["Pausar", "Pause"],
    ["Formato", "Format"],
    ["Plataforma", "Platform"],
    ["Carrossel", "Carousel"],
    ["slides", "slides"],
    ["Post estático", "Static post"],
    ["Slide", "Slide"],
    ["Stories", "Stories"],
  ];

  const norm = s => s.replace(/\s+/g, " ").trim();
  const ser = h => { const d = document.createElement("div"); d.innerHTML = h; return norm(d.innerHTML); };
  /* en: português → inglês · pt: o caminho de volta (inglês → português) */
  const MAPS = {
    en: { bl: new Map(BLOCOS), tx: new Map(TEXTOS) },
    pt: { bl: new Map(BLOCOS.map(([a, b]) => [ser(b), a])), tx: new Map(TEXTOS.map(([a, b]) => [norm(b), a])) }
  };
  const t = s => (LANG === "en" && MAPS.en.tx.has(s)) ? MAPS.en.tx.get(s) : s;

  /* ===== Troca dos textos (nos dois sentidos, na própria página, sem recarregar) ===== */
  const ATTRS = ["aria-label", "alt", "title", "data-title", "data-label"];
  const XHTML = "http://www.w3.org/1999/xhtml";
  function tr(el, to) {
    if (el.namespaceURI !== XHTML || /^(SCRIPT|STYLE|CANVAS)$/.test(el.tagName) || el.classList.contains("lang") || el.hasAttribute("data-i18n-skip")) return;
    const M = MAPS[to];
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v) { const k = norm(v); if (M.tx.has(k)) el.setAttribute(a, M.tx.get(k)); }
    }
    if (el.dataset.en !== undefined) {
      if (to === "en") { if (el._pt === undefined) el._pt = el.innerHTML; el.innerHTML = el.dataset.en; }
      else if (el._pt !== undefined) el.innerHTML = el._pt;
      return;
    }
    const kids = [...el.childNodes];
    if (!kids.some(n => n.nodeType === 3 && n.nodeValue.trim())) { [...el.children].forEach(c => tr(c, to)); return; }
    if (el.children.length) {                                   // texto com marcação dentro: casa o bloco inteiro
      const k = norm(el.innerHTML);
      if (M.bl.has(k)) { el.innerHTML = M.bl.get(k); return; }
    }
    kids.forEach(n => {                                         // senão, trecho por trecho (mantém os espaços das pontas)
      if (n.nodeType === 3) {
        const k = norm(n.nodeValue);
        if (k && M.tx.has(k)) { const m = /^(\s*)[\s\S]*?(\s*)$/.exec(n.nodeValue); n.nodeValue = m[1] + M.tx.get(k) + m[2]; }
      } else if (n.nodeType === 1) tr(n, to);
    });
  }
  /* converte um trecho de HTML de um idioma para o outro (usado pelos textos que o script separa em palavras/letras) */
  const convert = (html, from, to) => {
    if (from === to) return html;
    const d = document.createElement("div"); d.innerHTML = html; tr(d, to); return d.innerHTML;
  };
  const text = (s, to) => (MAPS[to].tx.get(norm(s)) || s);

  function page(to) {
    tr(document.body, to);
    document.title = text(document.title, to);
    const md = document.querySelector('meta[name="description"]');
    if (md) md.content = text(md.content, to);
    /* mesmos textos nos cartões de compartilhamento (Open Graph / Twitter) e no idioma da página */
    document.querySelectorAll('meta[property="og:title"],meta[property="og:description"],meta[property="og:image:alt"],meta[name="twitter:title"],meta[name="twitter:description"]').forEach(m => { m.content = text(m.content, to); });
    const ol = document.querySelector('meta[property="og:locale"]');
    if (ol) ol.content = to === "en" ? "en_US" : "pt_BR";
    /* mensagem que já vai escrita no WhatsApp */
    document.querySelectorAll('a[href*="api.whatsapp.com"]').forEach(a => {
      try {
        if (a._pt === undefined) a._pt = a.href;
        if (to === "pt") { a.href = a._pt; return; }
        const u = new URL(a._pt); u.searchParams.set("text", "Hi! I came from your portfolio and would like to talk about a project."); a.href = u.toString();
      } catch (e) {}
    });
  }

  /* ===== Botão PT / EN ===== */
  const paint = btn => {
    btn.setAttribute("aria-label", LANG === "en" ? "Switch language to Portuguese" : "Mudar idioma para inglês");
    btn.querySelectorAll(".lang__o").forEach(s => s.classList.toggle("is-on", s.getAttribute("lang") === (LANG === "en" ? "en" : "pt")));
  };
  function set(to) {
    if (to === LANG) return;
    LANG = to;
    root.lang = LANG === "en" ? "en" : "pt-BR";
    root.classList.toggle("is-en", LANG === "en");
    page(LANG);
    document.querySelectorAll(".lang").forEach(paint);
    /* quem monta texto por script (palavra rotativa, textos em letras, formulário...) refaz a sua parte */
    window.dispatchEvent(new CustomEvent("i18n:change", { detail: { lang: LANG } }));
    window.dispatchEvent(new Event("resize"));                 // as medidas se refazem com o tamanho novo dos textos
  }
  window.i18n = { get lang() { return LANG; }, t, convert, set };

  if (LANG === "en") page("en");
  document.querySelectorAll(".lang").forEach(paint);
  document.addEventListener("click", e => {
    if (!e.target.closest || !e.target.closest(".lang")) return;
    e.preventDefault();
    const next = LANG === "en" ? "pt" : "en";
    try { sessionStorage.setItem("lang", next); } catch (err) {}
    try { const u = new URL(location.href); if (u.searchParams.has("lang")) { u.searchParams.delete("lang"); history.replaceState(history.state, "", u); } } catch (err) {}
    set(next);
  });
  root.classList.add("i18n-ready");
})();
