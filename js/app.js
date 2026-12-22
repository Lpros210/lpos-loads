/* Liquidation Pros site v1 — vanilla JS, no build. ES first, EN toggle. */
(function () {
  "use strict";

  /* WhatsApp number for every button/link on the site (E.164, no "+"). Taken from BOL records — CONFIRM with Juan before publishing.
     Single source of truth is tools/site_config.py (PHONE_E164) — the static JSON-LD in every
     page's <script type="application/ld+json"> blocks is generated from that file by
     tools/gen_seo.py. This constant has no build step, so keep it matching PHONE_E164 by hand. */
  const WHATSAPP = "13239613868";
  /* ANALYTICS: GA4 property "www.lpros.com - GA4" (existing, verified live 2026-10-10). Meta Pixel / Google Ads
     conversion IDs: none confirmed yet (see outputs/continuous-cto/TRACKING_IDS_CHECK_2026-10-10.md); set them here when chosen. */
  const TRACKING = { GA4_ID: "G-X6LHSY1HBH", META_PIXEL_ID: "", GOOGLE_ADS_ID: "" };
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  if (TRACKING.GA4_ID) {
    const gs = document.createElement("script");
    gs.async = true;
    gs.src = "https://www.googletagmanager.com/gtag/js?id=" + TRACKING.GA4_ID;
    document.head.appendChild(gs);
    gtag("js", new Date());
    gtag("config", TRACKING.GA4_ID);
  }
  /* Lead events: WhatsApp / phone clicks and every form submit (forms then open WhatsApp). */
  document.addEventListener("click", function (e) {
    const a = e.target.closest && e.target.closest('a[href*="wa.me/"], a[href^="tel:"]');
    if (a) gtag("event", a.href.indexOf("tel:") === 0 ? "click_call" : "click_whatsapp", { link_url: a.href.split("?")[0], page_path: location.pathname });
  }, true);
  document.addEventListener("submit", function (e) {
    gtag("event", "generate_lead", { form_id: (e.target && e.target.id) || "form", page_path: location.pathname });
  }, true);
  /* Click map: one GA4 event per button (tap_<section>_<button>), per section seen (see_<section>), per form started (start_<form>).
     Names carry the detail, so they show in GA4 with no setup. Never sends what people type. */
  const trackName = function (s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40).replace(/_$/, ""); };
  document.addEventListener("click", function (e) {
    const el = e.target.closest && e.target.closest("a, button");
    if (!el) return;
    const box = el.closest("section[id], form[id], header, footer");
    const what = el.dataset.i18n || (el.dataset.lang && "lang_" + el.dataset.lang) || (el.hasAttribute("data-wa") && "whatsapp") || (el.hasAttribute("data-tel") && "call") || (el.hasAttribute("data-mail") && "email") || el.id || (el.getAttribute("href") || "button").split(/[?#]/)[0] || "button";
    gtag("event", trackName("tap_" + (box ? box.id || box.tagName : "page") + "_" + what), { page_path: location.pathname });
  }, true);
  const started = {};
  document.addEventListener("focusin", function (e) {
    const f = e.target.closest && e.target.closest("form");
    if (!f || started[f.id]) return;
    started[f.id] = 1;
    gtag("event", trackName("start_" + (f.id || "form")), { page_path: location.pathname });
  });
  if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver(function (rows) {
      rows.forEach(function (r) {
        if (!r.isIntersecting) return;
        seen.unobserve(r.target);
        gtag("event", trackName("see_" + r.target.id), { page_path: location.pathname });
      });
    }, { rootMargin: "0px 0px -40% 0px" });
    document.querySelectorAll("section[id]").forEach(function (s) { seen.observe(s); });
  }
  const FREIGHTQUOTE_URL = "https://www.freightquote.com/"; // no-signup instant quote; URL params not verified, so we give a copyable summary

  /* ---------- i18n dictionary (single source for both languages) ---------- */
  const T = {
    es: {
      tagline: "Tráileres de liquidación · Recoja en Texas",
      nav_quote: "Cotizar envío",
      lead_h2: "Entre a la lista de compradores", lead_sub: "Las cargas nuevas se avisan primero a la lista. Déjenos su WhatsApp y le escribimos cuando llegue algo que le sirva.",
      f_wa: "WhatsApp", f_buy: "Qué compra", lead_submit: "Entrar a la lista",
      su_h2: "Avíseme de cargas nuevas", su_sub: "Un correo corto con las cargas disponibles. Sin spam: se da de baja cuando quiera.",
      su_name: "Nombre", su_email: "Correo", su_wa: "WhatsApp (opcional)", su_type: "Tipo de comprador", su_interests: "Qué le interesa", su_lang: "Idioma preferido",
      su_t_pallet: "Revendedor de tarimas", su_t_flea: "Pulga / tianguis", su_t_online: "Revendedor en línea", su_t_mx: "Comprador en México", su_t_other: "Otro",
      su_i_cloth: "Mucha ropa", su_i_gm: "Mercancía general", su_i_elec: "Electrónicos", su_i_shoes: "Zapatos", su_i_home: "Hogar y muebles",
      su_l_es: "Español", su_l_en: "Inglés",
      su_consent_email: "Sí, quiero recibir correos de Liquidation Pros con cargas disponibles y novedades. Puedo darme de baja en cualquier momento.",
      su_consent_wa: "Sí, también quiero avisos por WhatsApp en este número (puedo escribir STOP para salir).",
      su_pop_t: "Cargas nuevas por correo", su_pop_b: "Reciba las cargas disponibles en su correo. Sin spam.", su_pop_go: "Suscribirme", su_pop_x: "Cerrar", su_submit: "Suscribirme", su_fine: "Le enviaremos un correo para confirmar. Solo entra a la lista cuando confirme.",
      su_done: "Gracias. Le enviaremos un correo corto para confirmar su dirección. Hasta que confirme no recibirá nada más.", su_err_wa: "Escriba su WhatsApp o desmarque el aviso por WhatsApp.",
      lead_done: "Guardado. Se abrió WhatsApp con su mensaje: toque Enviar ahí. Si no, use los botones:",
      sample_h: "Tráiler de muestra", sample_badge: "Muestra", sample_note_card: "Foto de muestra de un tráiler similar",
      video_h: "Video del tráiler",
      ship_seller: "Recogida: el comprador arregla su transporte (cotiza aquí)", ship_pickup: "Recogida en", pickup_label: "Texas (ubicación confirmada al reservar)", price_tbd: "Pida el precio por volumen",
      quote_h: "Cotizar envío", quote_sub: "Pida la cotización oficial de flete — recogida y envío dentro de EE. UU. solamente.",
      q_load: "Carga", q_any_load: "Sin carga específica (recoge en Texas)", q_dest: "Código postal (EE. UU.)", q_dest_hint: "Solo destinos en EE. UU. — no enviamos a México.", q_pallets: "Tarimas", q_btn: "Pedir cotización",
      q_generic: "El flete varía según destino y transportista — pida la cotización oficial abajo. No mostramos un estimado en dólares porque los fletes cambian seguido.",
      q_official: "Cotización oficial", q_fq: "Cotizar en Freightquote.com (sin registro)", q_fq_p: "Copie este resumen y péguelo en el cotizador:",
      q_copy: "Copiar resumen", q_copied: "Copiado ✓",
      q_wa: "Cotización oficial en 1 hora por WhatsApp", q_wa_p: "En esta carga el flete lo arregla el comprador con su propio transportista. Si necesita cotización de entrega, le confirmamos el precio en 1 hora en horario de oficina.",
      q_wa_lpos_p: "¿Prefiere que lo coticemos nosotros? Escríbanos y le respondemos en 1 hora.",
      nav_alerts: "Avisos", nav_loads: "Cargas", nav_how: "Cómo funciona", nav_waitlist: "Lista de espera", nav_guide: "Guía", nav_faq: "Preguntas", nav_contact: "Contacto",
      hero_eyebrow: "Mayorista B2B · Texas",
      hero_h1: "Tráileres completos. {p}.",
      hero_lead: "Recoja en San Antonio, TX (solo con tráiler) o venga a nuestra tienda en Hidalgo, TX. Vea el manifiesto y compre por WhatsApp.",
      hero_cta_how: "Cómo funciona", fact_from: "desde, por tráiler completo", fact_unit: "por unidad, en la carga más barata",
      hp_k: "Carga de menor precio ahora", hp_units: "unidades", hp_pallets: "tarimas", hp_unit: "por unidad", hp_cta: "Ver esta carga", hp_per: "por tráiler",
      hp_note: "Precio con recogida en Texas, sin flete. Devoluciones y sobrantes, se vende como está.",
      buyers_h: "Para quién es", buyers_sub: "Compradores que revenden y necesitan un costo por unidad que les cierre.",
      buyers1_h: "Vendedores de pulgas y tianguis", buyers1_p: "Variedad para surtir el puesto: ropa, juguetes, hogar y belleza. El costo por unidad aparece en cada carga.",
      buyers2_h: "Dueños de tiendas de ropa", buyers2_p: "Cargas con mucha ropa: filtre por porcentaje de ropa y revise el desglose por categoría antes de comprar.",
      buyers3_h: "Boutiques y revendedores en línea", buyers3_p: "Compre una carga y venda pieza por pieza. Cada carga muestra piezas, categorías y precio por unidad para calcular su margen.",
      gate_t: "Los 10 artículos de mayor valor", gate_note: "Mostramos 10 de {n} artículos. El resto es para cuentas gratis.",
      gate_h: "Ver manifiesto completo ({n} artículos) — cree una cuenta gratis",
      gate_p: "Déjenos su correo y le desbloqueamos el manifiesto completo de esta carga. Todavía no hay inicio de sesión: le avisamos por correo cuando esté listo.",
      gate_submit: "Pedir acceso gratis",
      gate_done: "Listo. Recibimos su solicitud y le desbloquearemos el manifiesto completo de esta carga. Le avisamos por correo; todavía no hay inicio de sesión.",
      su_err_rate: "Demasiados envíos seguidos. Intente de nuevo en unos minutos.", ts_err: "Complete la verificación de seguridad.",
      hero_cta_loads: "Ver cargas disponibles", hero_cta_wait: "Avisarme de cargas nuevas", hero_cta_signup: "Registrarme · exento de impuesto", nav_signup: "Registro",
      fact_loads: "cargas disponibles", fact_window: "precio fijo por tráiler", fact_border: "recoja con su transportista",
      hero_caption: "Tráiler de muestra: foto real de un tráiler que recibimos (mayo 2026).",
      trust_noauction: "Sin subastas — usted decide", trust_flatprice: "Precio fijo antes de comprometerse",
      trust_manifest: "Manifiesto real, no plantilla", trust_whatsapp: "Respuesta directa por WhatsApp",
      receiving_h: "Así recibimos las cargas", receiving_sub: "Video real de nuestra bodega. No corresponde a una carga específica de la lista.",
      receiving_play: "Toque para reproducir",
      loads_h2: "Cargas disponibles", loads_sub: "Precio fijo por tráiler completo. Reserve o compre; primero en reservar, primero en cargar.",
      loads_sold_h2: "Vendidas recientemente", loads_sold_sub: "Para que vea lo que normalmente llega.",
      status_available: "Disponible", status_sold: "Vendida", status_reserved: "Reservada", status_on_hold: "En espera", status_pending: "Pendiente",
      units: "Unidades", pallets: "Tarimas", location: "Ubicación", weight: "Peso aprox.", condition: "Condición",
      price_pickup: "+ flete · sale del área de San Antonio, TX", price_pickup_short: "+ flete", per_unit: "por unidad",
      delivered_quote: "Puesto en su bodega: cotizamos", see_load: "Ver carga", reserve: "Reservar", buy: "Comprar ahora", quote: "Cotizar flete",
      photo_pending: "Fotos pendientes", photo_pending_sub: "Se toman cuando el tráiler llega. Pídalas por WhatsApp.", photo_none_sample: "Sin fotos de muestra todavía.",
      photo_next_h: "Fotos del próximo tráiler", photo_next_sub: "Aún no tenemos fotos de muestra de esta línea. Le enviamos fotos reales del próximo tráiler por WhatsApp en cuanto llega.", photo_next_cta: "Pedir fotos por WhatsApp",
      how_guide: "¿Cómo compro?", how_h2: "Cómo funciona", how_sub: "Cuatro pasos. Sin cuenta, sin subasta.",
      how1_h: "Vea la carga", how1_p: "Unidades, tarimas, condición, ubicación y precio fijo en la misma pantalla.",
      how2_h: "Reserve o compre", how2_p: "Pida la carga y le confirmamos disponibilidad y precio. La carga es suya cuando su pago completo llega al banco. Primero el pago completo; no apartamos cargas.",
      how3_h: "Pague", how3_p: "Pago completo por transferencia o wire antes de liberar la carga. Le enviamos factura al confirmar.",
      how4_h: "Recoja o se la enviamos", how4_p: "Las cargas completas se recogen en San Antonio, TX, solo con tráiler (semi). También puede venir a nuestra tienda en Hidalgo, TX. Confirmamos los detalles al reservar. También puede pedirnos flete a su bodega en EE. UU. No enviamos a México. Si su transportista cruza a México, esa parte la coordina usted.",
      wait_h2: "Lista de espera de compradores", wait_sub: "Las cargas nuevas se avisan primero a la lista. Díganos qué busca y le escribimos por WhatsApp cuando llegue algo que le sirva.",
      f_name: "Nombre", f_company: "Empresa (opcional)", f_phone: "WhatsApp / teléfono", f_email: "Correo (opcional)", f_city: "Ciudad de entrega",
      notify_email: "Correo electrónico", notify_submit: "Avíseme por correo",
      other_cat_h: "Otras categorías", other_cat_sub: "Agotado por ahora. Deje su correo y le avisamos cuando haya disponibilidad.",
      status_soldout: "Agotado",
      cat_retail_title: "Mercancía general de cadena minorista", cat_retail_desc: "Tráileres completos de devoluciones y sobrantes de una cadena minorista de EE. UU. Disponibilidad variable — por ahora agotado.",
      cat_ecom_title: "Pacas de devoluciones de comercio electrónico — mercancía general", cat_ecom_desc: "Tarimas de devoluciones de clientes de tiendas en línea: mercancía general variada, vendidas por pieza. Por ahora agotado.",
      f_retailers: "Qué le interesa", f_budget: "Presupuesto por tráiler (USD)", f_notes: "Comentarios",
      f_consent: "Acepto que Liquidation Pros me contacte por WhatsApp o correo sobre cargas disponibles.",
      f_submit_wait: "Entrar a la lista", f_send_wa: "Abrir WhatsApp para enviar", wa_blocked: "Guardado. Su navegador bloqueó la ventana: toque \"Abrir WhatsApp para enviar\" para que recibamos su solicitud.", f_send_mail: "Enviar por correo",
      f_qty: "Tarimas o unidades", f_dest: "Destino (ciudad, estado)", f_zip: "Código postal / CP",
      f_offer: "Su oferta (USD)", f_offer_hint: "Ofertas razonables se responden el mismo día.",
      form_saved: "Guardado. Se abrió WhatsApp con su mensaje: toque Enviar ahí. Si no, envíelo por WhatsApp o correo para que lo recibamos:",
      auth_login: "Iniciar sesión", auth_signup: "Crear cuenta", auth_email: "Correo", auth_password: "Contraseña",
      auth_no_account: "¿No tiene cuenta?", auth_have_account: "¿Ya tiene cuenta?",
      auth_not_ready: "El inicio de sesión aún no está disponible. Contáctenos por WhatsApp.",
      auth_check_email: "Revise su correo para confirmar su cuenta, luego inicie sesión.",
      auth_error: "No se pudo completar. Intente de nuevo.",
      faq_h2: "Preguntas frecuentes",
      faq1_q: "¿Puedo ver el manifiesto antes de pagar?", faq1_a: "Sí — le enviamos el manifiesto para que revise el contenido y el valor estimado de venta al menudeo antes de comprometerse con una carga.",
      faq2_q: "¿El precio incluye el flete o es solo la mercancía?", faq2_a: "El precio de la mercancía y el flete se cotizan por separado — así puede elegir recoger usted mismo (en Texas) o que le coticemos el flete hasta su bodega en EE. UU. No enviamos a México. Le damos ambos números para que quede claro.",
      faq3_q: "¿Ustedes organizan el flete o solo venden la mercancía?", faq3_a: "Las dos opciones — puede organizar su propio flete/recolección, o le cotizamos el flete usando costos reales recientes de esa ruta hasta su bodega en EE. UU.",
      faq4_q: "¿Dónde recojo la mercancía?", faq4_a: "Las cargas completas se recogen en San Antonio, TX, solo con tráiler (semi). También puede venir a nuestra tienda en Hidalgo, TX. Le confirmamos los detalles al reservar su carga.",
      faq5_q: "¿Cómo confirmo que mi pago (Zelle/transferencia) ya fue recibido?", faq5_a: "Mándenos por WhatsApp una captura de pantalla o el número de confirmación de su pago y lo verificamos y le confirmamos.",
      faq6_q: "¿Con qué frecuencia tienen cargas nuevas disponibles?", faq6_a: "Nos movemos rápido — no almacenamos inventario, así que las cargas rotan en cuestión de un día tras llegar. La disponibilidad depende de lo que esté entrando. Escríbanos por WhatsApp y le decimos qué hay disponible ahora mismo.",
      faq_see_all: "Ver todas las preguntas →",
      faqp_h1: "Preguntas frecuentes", faqp_lead: "Respuestas directas a lo que más nos preguntan los compradores por WhatsApp. Si no está aquí, escríbenos.",
      faqp_cta_h: "¿Otra pregunta?", faqp_cta_p: "Escríbenos por WhatsApp y te respondemos directo.", faqp_cta_btn: "Preguntar por WhatsApp",
      faqp_t_manifests: "Manifiestos", faqp_t_pricing: "Precios y pagos", faqp_t_freight: "Flete y cotizaciones",
      faqp_t_pickup: "Recolección en Texas", faqp_t_payment: "Formas de pago", faqp_t_timing: "Disponibilidad",
      faqp_t_border: "Recoja en la frontera",
      border_h: "Recolección en Texas / Texas pickup",
      border_p: "Recolección en Texas; la ubicación exacta se confirma al reservar. Usted recoge con su propio transportista; no organizamos flete ni cruce a México. Antes de cruzar tenga listo: identificación del chofer, transportista y placas, ventana de recolección confirmada, comprobante de pago recibido, RFC del exportador, pedimento de exportación y persona de contacto en sitio.",
      border_line_h: "Recolección:", border_faq_link: "Ver la opción de recoger usted mismo para ahorrar en flete →",
      contact_h2: "Contacto", contact_sub: "Hablamos español e inglés. Respondemos más rápido por WhatsApp.",
      contact_wa: "WhatsApp", contact_phone: "Llamar", contact_mail: "Correo", contact_addr: "Bodega",
      contact_form_h: "Escríbanos", f_msg: "Mensaje",
      ftr_about: "Liquidation Pros LLC compra tráileres y tarimas de liquidación de las principales fuentes de liquidación directamente en EE. UU. y los vende a mayoristas, con recolección en Texas.",
      ftr_fine: "Precios en USD, recogiendo en Texas salvo indicación. Mercancía vendida tal como está. Los nombres de tiendas son marcas de sus dueños y se usan solo para describir el origen.",
      ftr_privacy: "Aviso de privacidad", ftr_terms: "Términos de venta", ftr_contact: "Contacto",
      priv_h1: "Aviso de privacidad", priv_updated: "Última actualización: septiembre 2026",
      priv_lead: "Este aviso explica, en lenguaje sencillo, qué datos recopilamos cuando usted usa el formulario de cotización o nos escribe por WhatsApp, y cómo los usamos.",
      priv_collect_h: "Qué datos recopilamos", priv_collect_p: "Cuando llena el formulario de cotización, lista de espera o contacto, o nos escribe por WhatsApp, guardamos: su nombre, número de WhatsApp/teléfono, ciudad de entrega o destino, qué le interesa comprar, presupuesto (si lo indica) y cualquier comentario que nos deje. No pedimos ni guardamos datos de tarjeta de pago en el sitio. También usamos Google Analytics para contar visitas y clics (páginas vistas, clics a WhatsApp o teléfono, envíos de formularios); Google puede usar cookies para esto. Los formularios se guardan en nuestro CRM (Zoho). Si se suscribe al correo, también guardamos su correo, tipo de comprador, intereses, idioma y el registro de su consentimiento (texto, fecha y hora). Puede darse de baja en cualquier momento respondiendo \"BAJA\" a cualquier correo nuestro.",
      priv_use_h: "Para qué los usamos", priv_use_p: "Solo para responder su cotización o solicitud, avisarle de cargas disponibles que coincidan con lo que busca, y coordinar recolección o flete. No los usamos para nada más.",
      priv_share_h: "No vendemos sus datos", priv_share_p: "Liquidation Pros LLC no vende ni renta su información a terceros. Sus datos solo se usan internamente para atenderlo.",
      priv_delete_h: "Cómo pedir que borremos sus datos", priv_delete_p: "Escríbanos por WhatsApp o al correo juan@lpros.biz pidiendo que eliminemos su información y lo hacemos.",
      term_h1: "Términos de venta", term_updated: "Última actualización: septiembre 2026",
      term_lead: "Resumen simple de cómo vendemos: sin letra chica más allá de lo siguiente.",
      term_asis_h: "Mercancía tal como está", term_asis_p: "Toda la mercancía es liquidación (devoluciones, sobrantes o retiros de anaquel) y se vende tal como está, según el manifiesto que le compartimos. No aceptamos devoluciones por condición ya descrita en el manifiesto.",
      term_pickup_h: "Recolección o flete", term_pickup_p: "Las cargas completas se recogen en San Antonio, TX, solo con tráiler (semi). También puede venir a nuestra tienda en Hidalgo, TX. Si necesita que se la enviemos, el flete se cotiza aparte, por separado del precio de la mercancía.",
      term_price_h: "Precios en dólares", term_price_p: "Todos los precios publicados están en USD. No hay comisión de plataforma ni impuesto de venta de EE. UU. sobre el precio de recogida.",
      term_noauction_h: "Sin subastas", term_noauction_p: "Vendemos a precio fijo publicado, primero en reservar/comprar, primero en cargar. No subastamos las cargas.",
      term_payment_h: "Pago antes de liberar la carga", term_payment_p: "La mercancía se libera para recolección o envío hasta confirmar el pago completo.",
      contactp_h1: "Contacto", contactp_lead: "Hablamos español e inglés. WhatsApp es lo más rápido.",
      e404_h1: "Página no encontrada", e404_p: "El enlace puede estar mal escrito o la página ya no existe.", e404_cta: "Volver al inicio",
      back: "Todas las cargas", ref: "Ref.", listed: "Publicada", sale_window: "Primero en reservar", window_note: "Primero en reservar, primero en cargar.",
      condition_h: "Condición", manifest_h: "Manifiesto", photos_h: "Fotos del tráiler",
      manifest_pending: "El manifiesto completo (CSV del vendedor) está disponible. Pídalo por WhatsApp con la referencia de la carga; el desglose por categoría se mostrará aquí cuando lo importemos.",
      manifest_none: "Esta carga se vendió sin manifiesto por categoría. Categorías vistas en el tráiler:",
      cat: "Categoría", qty: "Unidades", retail: "Valor de tienda", note: "Nota",
      retail_note: "Valor de tienda ≠ precio de reventa.",
      cond_returns_mixed: "Devoluciones y sobrantes sin revisar, mezclados",
      cond_returns_mixed_p: "Mercancía general de un centro de devoluciones: nuevo en caja, caja abierta y piezas dañadas mezcladas. Sin clasificar. Se vende el tráiler completo tal como está.",
      cond_salvage: "Retiros de anaquel (dañado / caja abierta)",
      cond_salvage_p: "Tarimas de retiro de anaquel: empaques abiertos o dañados, producto usable en su mayoría. Se vende tal como está.",
      cond_customer_returns: "Devoluciones de clientes, sin clasificar",
      cond_customer_returns_p: "Pacas de devoluciones de clientes: ropa, calzado y mercancía general mezclada, sin clasificar. Se vende por tarima, precio fijo.",
      returns_h: "Pacas de devoluciones", returns_sub: "Devoluciones de clientes por tarima — ropa, calzado y mercancía general mezclada. Precio fijo por tarima.",
      pickup_h: "Recogida en", pickup_p: "Las cargas completas se recogen en San Antonio, TX, solo con tráiler (semi). También puede venir a nuestra tienda en Hidalgo, TX. Cita previa.",
      delivered_h: "Puesto en su bodega", delivered_p: "Cotizamos flete a su bodega en EE. UU. Diga su ciudad. No enviamos a México.",
      fine_buybox: "Precio fijo por tráiler completo, USD, sin impuesto de venta de EE. UU. Sin comisiones de plataforma.",
      wa_open: "Se abrirá WhatsApp con el mensaje listo.", mail_open: "Se abrirá su correo con el mensaje listo.",
      dlg_reserve: "Reservar esta carga", dlg_buy: "Comprar esta carga", dlg_quote: "Cotizar flete", dlg_wait: "Lista de espera",
      opt_pickup: "Recojo en Texas", opt_delivered: "Puesto en mi bodega (cotizar)",
      sold_banner: "Esta carga ya se vendió. Entre a la lista de espera para la siguiente.",
      hold_banner: "Esta carga está en espera y no está a la venta por ahora. Entre a la lista de espera para la siguiente.",
      pending_banner: "Esta carga ya está reservada/vendida y no está disponible por ahora. Entre a la lista de espera para la siguiente.",
      err_required: "Faltan datos obligatorios.",
      any: "Cualquiera",
      buy_wa: "Comprar por WhatsApp", see_manifest: "Ver manifiesto", f_cat: "Categoría", f_min: "Precio de tienda", f_all: "Todo", cat_shoes: "Zapatos", i_cat: "Categoría", isort_low: "Precio: menor a mayor",
      st_price: "Precio + flete", st_retail: "Valor de tienda", st_pct: "% del valor", st_pieces: "Piezas", st_pallets: "Tarimas", st_clothing: "Ropa", st_ppp: "Por pieza",
      pallets_unm: "sin manifiesto", pallets_man: "con manifiesto", pcs: "piezas", pallets_l: "tarimas", per_piece: "por pieza",
      mix_clothing: "Ropa", mix_gm: "Mercancía general", mix_hba: "Salud y belleza", mix_food: "Alimentos", mix_other: "Otros",
      mix_clothing_l: "Ropa, calzado y accesorios", mix_gm_l: "Mercancía general (juguetes, hogar, otros)", mix_hba_l: "Salud, belleza y esenciales", mix_food_l: "Alimentos y bebidas", mix_other_l: "Sin clasificar",
      tools_sort: "Ordenar", tools_clothing: "Ropa", tools_manifest: "Manifiesto", tools_count: "camiones", tools_reset: "Quitar filtros", tools_none: "Ninguna carga coincide con estos filtros.",
      sort_new: "Más recientes", sort_price_asc: "Precio: menor a mayor", sort_price_desc: "Precio: mayor a menor", sort_pct_asc: "% del valor: menor primero", sort_cloth_desc: "Más ropa primero", sort_pieces_desc: "Más piezas primero",
      f_cloth_any: "Cualquiera", f_cloth_hi: "40% o más", f_cloth_lo: "Menos de 20%", f_man_any: "Cualquiera", f_man_item: "Con lista de artículos", f_man_none: "Sin manifiesto",
      mix_h: "Qué trae (por piezas)", mix_note: "Piezas por categoría, estimadas a partir de la descripción de cada artículo. Valor de tienda ≠ precio de reventa.",
      pct_note: "% del valor = precio del tráiler ÷ valor de tienda del manifiesto. Las tarimas sin manifiesto no entran en este %.",
      items_h: "Lista de artículos", items_search: "Buscar artículo", items_search_ph: "Artículo o UPC", items_sort: "Ordenar", items_loading: "Cargando la lista…", items_error: "No se pudo cargar la lista. Pídala por WhatsApp.",
      isort_value: "Valor total", isort_unit: "Precio de tienda unitario", isort_qty: "Cantidad", isort_az: "A–Z",
      dl_csv: "Descargar manifiesto (CSV)", i_item: "Artículo", i_qty: "Cant.", i_unit: "Precio tienda", i_ext: "Valor total", i_showing: "Mostrando", i_of: "de", i_lines: "artículos", i_prev: "Anterior", i_next: "Siguiente", i_page: "Página", i_empty: "Ningún artículo coincide con la búsqueda.",
      items_sum: "líneas de artículo", unm_note: "Este tráiler no tiene manifiesto: se cobra por tarima ($450 c/u) y no hay lista de contenido. Se vende tal como llega.",
      list_sold: "La lista de artículos solo se publica mientras la carga está disponible.",
      avail_h2: "Disponibles ahora", avail_sub: "Camiones reales que tenemos hoy. Precio fijo, recoja en Texas.", avail_none: "Ahora no hay camiones disponibles. Escríbanos por WhatsApp y le decimos qué llega esta semana.",
      samples_h2: "Cargas de muestra", samples_sub: "Camiones reales que ya vendimos. Le muestran lo que conseguimos por pedido.",
      sample_honest: "Carga de muestra. La conseguimos por pedido; disponibilidad y precio final se confirman antes de que pague.",
      sample_real: "Camión real, ya vendido", ask_price: "Pida el precio", sample_wa: "Quiero un camión como este", reserve_short: "Reservar",
      cats_h: "También conseguimos por pedido", cats_sub: "Aún sin muestra en el sitio. Pregunte por precio y disponibilidad.",
      cat_c_shoes: "Calzado", cat_c_elec: "Electrónicos", cat_c_home: "Hogar y muebles", cat_c_app: "Ropa", cat_c_hba: "Belleza y cuidado personal",
      f_city: "Ciudad de recogida", sample_banner: "Esta es una carga de muestra de un camión real que ya vendimos.", sample_pickup: "Recogida: Texas, confirmada al cotizar",
      sample_fine: "Disponibilidad y precio final se confirman por WhatsApp antes de que pague.", city_any: "Todas",
    },
    en: {
      tagline: "Liquidation truckloads · Pickup in Texas",
      nav_quote: "Shipping quote",
      lead_h2: "Join the buyer list", lead_sub: "New loads go to the list first. Leave your WhatsApp and we message you when a fit lands.",
      f_wa: "WhatsApp", f_buy: "What you buy", lead_submit: "Join the list",
      su_h2: "Get new loads by email", su_sub: "One short email with the loads available. No spam: unsubscribe any time.",
      su_name: "Name", su_email: "Email", su_wa: "WhatsApp (optional)", su_type: "Buyer type", su_interests: "What you want", su_lang: "Preferred language",
      su_t_pallet: "Pallet reseller", su_t_flea: "Flea market", su_t_online: "Online reseller", su_t_mx: "Mexico-side buyer", su_t_other: "Other",
      su_i_cloth: "Clothing-heavy", su_i_gm: "General merchandise", su_i_elec: "Electronics", su_i_shoes: "Shoes", su_i_home: "Home and furniture",
      su_l_es: "Spanish", su_l_en: "English",
      su_consent_email: "Yes, send me emails from Liquidation Pros about available loads and updates. I can unsubscribe at any time.",
      su_consent_wa: "Yes, also send me WhatsApp notices at this number (I can reply STOP to opt out).",
      su_pop_t: "New loads by email", su_pop_b: "Get the available loads in your inbox. No spam.", su_pop_go: "Sign me up", su_pop_x: "Close", su_submit: "Sign me up", su_fine: "We will email you to confirm. You join the list only after you confirm.",
      su_done: "Thanks. We will send you a short email to confirm your address. Until you confirm you will not get anything else.", su_err_wa: "Enter your WhatsApp number or untick the WhatsApp notices box.",
      lead_done: "Saved. WhatsApp opened with your message: tap Send there. If not, use the buttons:",
      sample_h: "Sample truck", sample_badge: "Sample", sample_note_card: "Sample photo of a similar trailer",
      video_h: "Trailer video",
      ship_seller: "Pickup: buyer arranges transport (quote here)", ship_pickup: "Pickup in", pickup_label: "Texas (location confirmed on reservation)", price_tbd: "Ask for volume price",
      quote_h: "Shipping quote", quote_sub: "Request the official freight quote — pickup and shipping within the US only.",
      q_load: "Load", q_any_load: "No specific load (pickup in Texas)", q_dest: "ZIP code (US)", q_dest_hint: "US destinations only — we do not ship to Mexico.", q_pallets: "Pallets", q_btn: "Request quote",
      q_generic: "Freight varies by destination and carrier — request the official quote below. We don't show a dollar estimate here because freight costs change often.",
      q_official: "Official quote", q_fq: "Quote on Freightquote.com (no signup)", q_fq_p: "Copy this summary and paste it into the quote tool:",
      q_copy: "Copy summary", q_copied: "Copied ✓",
      q_wa: "Official quote in 1 hour on WhatsApp", q_wa_p: "Freight on this load is arranged by the buyer with their own carrier. If you need a delivery quote, we confirm the price within 1 hour during office hours.",
      q_wa_lpos_p: "Prefer we quote it? Message us and we answer within 1 hour.",
      nav_alerts: "Alerts", nav_loads: "Loads", nav_how: "How it works", nav_waitlist: "Waitlist", nav_guide: "Guide", nav_faq: "FAQ", nav_contact: "Contact",
      hero_eyebrow: "B2B wholesaler · Texas",
      hero_h1: "Full truckloads. {p}.",
      hero_lead: "Pick up in San Antonio, TX (semi truck only) or visit our store in Hidalgo, TX. Check the manifest and buy on WhatsApp.",
      hero_cta_how: "How it works", fact_from: "from, per full truckload", fact_unit: "per unit, on the lowest-priced load",
      hp_k: "Lowest-priced load right now", hp_units: "units", hp_pallets: "pallets", hp_unit: "per unit", hp_cta: "View this load", hp_per: "per truckload",
      hp_note: "Texas pickup price, freight not included. Returns and overstock, sold as-is.",
      buyers_h: "Who buys from us", buyers_sub: "Resellers who need a cost per unit that works.",
      buyers1_h: "Swap-meet and flea-market vendors", buyers1_p: "Variety to stock the stall: clothing, toys, home and beauty. The cost per unit shows on every load.",
      buyers2_h: "Clothing store owners", buyers2_p: "Clothing-heavy loads: filter by clothing share and check the category mix before you buy.",
      buyers3_h: "Boutique and online resellers", buyers3_p: "Buy a load and sell piece by piece. Every load shows pieces, categories and cost per unit so you can work out your margin.",
      gate_t: "Top 10 items by value", gate_note: "Showing 10 of {n} items. The rest is for free accounts.",
      gate_h: "See full manifest ({n} items) — create a free account",
      gate_p: "Leave your email and we will unlock the full manifest for this load. There is no login yet: we email you when it is ready.",
      gate_submit: "Request free access",
      gate_done: "Done. We got your request and will unlock the full manifest for this load. We will email you; there is no login yet.",
      su_err_rate: "Too many submissions in a row. Please try again in a few minutes.", ts_err: "Please complete the security check.",
      hero_cta_loads: "See available loads", hero_cta_wait: "Notify me of new loads", hero_cta_signup: "Sign up · tax exempt", nav_signup: "Sign up",
      fact_loads: "loads available", fact_window: "fixed price per truckload", fact_border: "pickup with your own carrier",
      hero_caption: "Sample truck: real photo of a trailer we received (May 2026).",
      trust_noauction: "No auctions — you decide", trust_flatprice: "Flat price before you commit",
      trust_manifest: "Real manifest, not a template", trust_whatsapp: "Direct answers on WhatsApp",
      receiving_h: "How we actually receive loads", receiving_sub: "Real video from our warehouse. Not footage of a specific load in the list below.",
      receiving_play: "Tap to play",
      loads_h2: "Available loads", loads_sub: "Fixed price per full truckload. Reserve or buy; first to reserve, first to load.",
      loads_sold_h2: "Recently sold", loads_sold_sub: "So you can see what usually comes in.",
      status_available: "Available", status_sold: "Sold", status_reserved: "Reserved", status_on_hold: "On hold", status_pending: "Pending",
      units: "Units", pallets: "Pallets", location: "Location", weight: "Approx. weight", condition: "Condition",
      price_pickup: "+ shipping · ships from the San Antonio, TX area", price_pickup_short: "+ shipping", per_unit: "per unit",
      delivered_quote: "Delivered to your warehouse: we quote", see_load: "View load", reserve: "Reserve", buy: "Buy now", quote: "Shipping quote",
      photo_pending: "Photos pending", photo_pending_sub: "Taken when the trailer lands. Ask on WhatsApp.", photo_none_sample: "No sample photos yet.",
      photo_next_h: "Photos of the next trailer", photo_next_sub: "We don't have sample photos for this line yet. We'll send real photos of the next trailer over WhatsApp as soon as it lands.", photo_next_cta: "Ask for photos on WhatsApp",
      how_guide: "How do I buy?", how_h2: "How it works", how_sub: "Four steps. No account, no auction.",
      how1_h: "Look at the load", how1_p: "Units, pallets, condition, location and fixed price on one screen.",
      how2_h: "Reserve or buy", how2_p: "Request the load and we confirm availability and price. The load is yours when your full payment clears our bank. Full payment first; we do not hold loads.",
      how3_h: "Pay", how3_p: "Full payment by wire or ACH before the load is released. We send an invoice on confirmation.",
      how4_h: "Pick up or we ship", how4_p: "Full loads are picked up in San Antonio, TX, by semi truck only. You can also come to our store in Hidalgo, TX. We confirm the details when you reserve. You can also ask us for freight to your US warehouse. We don't ship to Mexico. If your carrier crosses into Mexico, you arrange that part.",
      wait_h2: "Buyer waitlist", wait_sub: "New loads go to the waitlist first. Tell us what you want and we message you on WhatsApp when a fit lands.",
      f_name: "Name", f_company: "Company (optional)", f_phone: "WhatsApp / phone", f_email: "Email (optional)", f_city: "Delivery city",
      notify_email: "Email address", notify_submit: "Notify me by email",
      other_cat_h: "Other categories", other_cat_sub: "Sold out for now. Leave your email and we'll notify you when available.",
      status_soldout: "Sold out",
      cat_retail_title: "General merchandise from a major US retailer", cat_retail_desc: "Full truckloads of returns and overstock from a major US retailer. Availability varies — sold out for now.",
      cat_ecom_title: "E-commerce Returns Pallets — General Merchandise", cat_ecom_desc: "Online-retail customer-return pallets: assorted general merchandise, sold by the piece. Sold out for now.",
      f_retailers: "What you want", f_budget: "Budget per truckload (USD)", f_notes: "Notes",
      f_consent: "I agree that Liquidation Pros may contact me on WhatsApp or email about available loads.",
      f_submit_wait: "Join the waitlist", f_send_wa: "Open WhatsApp to send", wa_blocked: "Saved. Your browser blocked the popup: tap \"Open WhatsApp to send\" so we receive your request.", f_send_mail: "Send via email",
      f_qty: "Pallets or units", f_dest: "Destination (city, state)", f_zip: "ZIP / postal code",
      f_offer: "Your offer (USD)", f_offer_hint: "Reasonable offers get a same-day answer.",
      auth_login: "Log in", auth_signup: "Create account", auth_email: "Email", auth_password: "Password",
      auth_no_account: "No account?", auth_have_account: "Already have an account?",
      auth_not_ready: "Login isn't available yet. Reach us on WhatsApp instead.",
      auth_check_email: "Check your email to confirm your account, then log in.",
      auth_error: "Couldn't complete that. Please try again.",
      form_saved: "Saved. WhatsApp opened with your message: tap Send there. If not, send it on WhatsApp or email so we receive it:",
      faq_h2: "Frequently asked questions",
      faq1_q: "Can I see the manifest before I pay?", faq1_a: "Yes — we send the manifest so you can review contents and estimated retail value before you commit to a load.",
      faq2_q: "Does the price include freight, or is that separate?", faq2_a: "Merchandise price and freight are quoted separately — that lets you choose your own pickup (in Texas) or have us quote freight to your US warehouse (we do not ship to Mexico). We'll give you both numbers so it's clear.",
      faq3_q: "Do you arrange freight, or do you only sell the merchandise?", faq3_a: "Both — you're welcome to arrange your own pickup/trucking, or we can quote freight for you based on real recent lane costs to get it to your US warehouse.",
      faq4_q: "Where do I pick up the merchandise?", faq4_a: "Full loads are picked up in San Antonio, TX, by semi truck only. You can also come to our store in Hidalgo, TX. We confirm the details when you reserve your load.",
      faq5_q: "How do I confirm my payment (Zelle/wire) was received?", faq5_a: "Send us a screenshot or confirmation number of your payment on WhatsApp and we'll verify it and confirm back to you.",
      faq6_q: "How often do you have new loads available?", faq6_a: "We move fast — we don't warehouse inventory, so loads turn over roughly within a day of arrival. Availability depends on what's coming in. Message us on WhatsApp and we'll tell you what's available right now.",
      faq_see_all: "See all questions →",
      faqp_h1: "Frequently asked questions", faqp_lead: "Direct answers to what buyers ask us most on WhatsApp. Not here? Message us.",
      faqp_cta_h: "Another question?", faqp_cta_p: "Message us on WhatsApp and we'll answer directly.", faqp_cta_btn: "Ask on WhatsApp",
      faqp_t_manifests: "Manifests", faqp_t_pricing: "Pricing & Payment", faqp_t_freight: "Freight & Quotes",
      faqp_t_pickup: "Pickup in Texas", faqp_t_payment: "Payment Methods", faqp_t_timing: "Timing / Availability",
      faqp_t_border: "Border pickup",
      border_h: "Recolección en Texas / Texas pickup",
      border_p: "Pickup in Texas; the exact location is confirmed on reservation. You pick up with your own carrier; we do not arrange freight or the border crossing into Mexico. Before you cross, have ready: driver ID, carrier name and tractor/trailer plates, a confirmed pickup window, proof of payment received, exporter RFC, export pedimento or corresponding customs document, and an on-site contact to sign the packing list.",
      border_line_h: "Pickup:", border_faq_link: "See the self-pickup option to save on freight →",
      contact_h2: "Contact", contact_sub: "We speak Spanish and English. WhatsApp gets the fastest reply.",
      contact_wa: "WhatsApp", contact_phone: "Call", contact_mail: "Email", contact_addr: "Warehouse",
      contact_form_h: "Message us", f_msg: "Message",
      ftr_about: "Liquidation Pros LLC buys liquidation truckloads and pallets from major retail liquidation sources directly in the US and sells them to wholesalers, with pickup in Texas.",
      ftr_fine: "Prices in USD, picked up in Texas unless stated. Merchandise sold as-is. Retailer names are trademarks of their owners and are used only to describe origin.",
      ftr_privacy: "Privacy notice", ftr_terms: "Terms of sale", ftr_contact: "Contact",
      priv_h1: "Privacy notice", priv_updated: "Last updated: September 2026",
      priv_lead: "This notice explains, in plain language, what data we collect when you use the quote form or message us on WhatsApp, and how we use it.",
      priv_collect_h: "What data we collect", priv_collect_p: "When you fill in the quote, waitlist or contact form, or message us on WhatsApp, we save: your name, WhatsApp/phone number, delivery city or destination, what you're interested in buying, budget (if given) and any notes you leave. We do not ask for or store payment card data on the site. We also use Google Analytics to count visits and clicks (page views, WhatsApp/phone clicks, form submits); Google may use cookies for this. Form submissions are stored in our CRM (Zoho). If you join the email list we also save your email, buyer type, interests, language and a record of your consent (wording, date and time). You can unsubscribe any time by replying \"UNSUBSCRIBE\" to any of our emails.",
      priv_use_h: "What we use it for", priv_use_p: "Only to answer your quote or request, tell you about available loads that match what you're looking for, and coordinate pickup or freight. We do not use it for anything else.",
      priv_share_h: "We do not sell your data", priv_share_p: "Liquidation Pros LLC does not sell or rent your information to third parties. Your data is only used internally to help you.",
      priv_delete_h: "How to request deletion", priv_delete_p: "Message us on WhatsApp or email juan@lpros.biz asking us to delete your information and we will.",
      term_h1: "Terms of sale", term_updated: "Last updated: September 2026",
      term_lead: "A plain summary of how we sell: no fine print beyond the following.",
      term_asis_h: "Merchandise sold as-is", term_asis_p: "All merchandise is liquidation stock (returns, overstock or shelf pulls) and is sold as-is, per the manifest we share with you. We do not accept returns for condition already described in the manifest.",
      term_pickup_h: "Pickup or freight", term_pickup_p: "Full loads are picked up in San Antonio, TX, by semi truck only. You can also come to our store in Hidalgo, TX. If you need us to ship it, freight is quoted separately from the merchandise price.",
      term_price_h: "Prices in US dollars", term_price_p: "All posted prices are in USD. There is no platform fee or US sales tax on the pickup price.",
      term_noauction_h: "No auctions", term_noauction_p: "We sell at a fixed posted price, first to reserve/buy, first to load. We do not auction loads.",
      term_payment_h: "Payment before release", term_payment_p: "Merchandise is released for pickup or shipping only after payment is confirmed in full.",
      contactp_h1: "Contact", contactp_lead: "We speak Spanish and English. WhatsApp is fastest.",
      e404_h1: "Page not found", e404_p: "The link may be mistyped, or the page no longer exists.", e404_cta: "Back to home",
      back: "All loads", ref: "Ref.", listed: "Listed", sale_window: "First to reserve", window_note: "First to reserve, first to load.",
      condition_h: "Condition", manifest_h: "Manifest", photos_h: "Truck photos",
      manifest_pending: "The full manifest (seller CSV) is available. Ask on WhatsApp with the load reference; the category breakdown will show here once imported.",
      manifest_none: "This load sold without a category manifest. Categories seen in the truck:",
      cat: "Category", qty: "Units", retail: "Retail value", note: "Note",
      retail_note: "Retail value ≠ resale price.",
      cond_returns_mixed: "Unsorted returns and overstock, mixed",
      cond_returns_mixed_p: "General merchandise from a retail return center: new in box, open box and damaged pieces mixed together. Unsorted. Sold as a full truckload, as-is.",
      cond_salvage: "Shelf pulls (damaged / open box)",
      cond_salvage_p: "Shelf-pull pallets: open or damaged packaging, product mostly usable. Sold as-is.",
      cond_customer_returns: "Customer returns, unsorted",
      cond_customer_returns_p: "Customer-return pallets: clothing, footwear and general merchandise mixed together, unsorted. Sold per pallet, fixed price.",
      returns_h: "Return Pallets", returns_sub: "Customer returns sold per pallet — mixed clothing, footwear and general merchandise. Fixed price per pallet.",
      pickup_h: "Picked up at", pickup_p: "Full loads are picked up in San Antonio, TX, by semi truck only. You can also come to our store in Hidalgo, TX. By appointment.",
      delivered_h: "Delivered to your warehouse", delivered_p: "We quote freight to your US warehouse. Tell us your city. We do not ship to Mexico.",
      fine_buybox: "Fixed price per full truckload, USD, no US sales tax. No platform fees.",
      wa_open: "WhatsApp will open with the message ready.", mail_open: "Your email app will open with the message ready.",
      dlg_reserve: "Reserve this load", dlg_buy: "Buy this load", dlg_quote: "Shipping quote", dlg_wait: "Waitlist",
      opt_pickup: "I pick up in Texas", opt_delivered: "Delivered to my warehouse (quote)",
      sold_banner: "This load has sold. Join the waitlist for the next one.",
      hold_banner: "This load is on hold and not for sale right now. Join the waitlist for the next one.",
      pending_banner: "This load is reserved/sold and not available right now. Join the waitlist for the next one.",
      err_required: "Required fields are missing.",
      any: "Any",
      buy_wa: "Buy on WhatsApp", see_manifest: "View manifest", f_cat: "Category", f_min: "Retail price", f_all: "All", cat_shoes: "Shoes", i_cat: "Category", isort_low: "Price: low to high",
      st_price: "Price + shipping", st_retail: "Retail value", st_pct: "% of retail", st_pieces: "Pieces", st_pallets: "Pallets", st_clothing: "Clothing", st_ppp: "Per piece",
      pallets_unm: "unmanifested", pallets_man: "manifested", pcs: "pieces", pallets_l: "pallets", per_piece: "per piece",
      mix_clothing: "Clothing", mix_gm: "General merch", mix_hba: "Health & beauty", mix_food: "Food", mix_other: "Other",
      mix_clothing_l: "Clothing, shoes & accessories", mix_gm_l: "General merchandise (toys, home, other)", mix_hba_l: "Health, beauty & essentials", mix_food_l: "Food & beverage", mix_other_l: "Unclassified",
      tools_sort: "Sort", tools_clothing: "Clothing", tools_manifest: "Manifest", tools_count: "trucks", tools_reset: "Clear filters", tools_none: "No loads match these filters.",
      sort_new: "Newest", sort_price_asc: "Price: low to high", sort_price_desc: "Price: high to low", sort_pct_asc: "% of retail: lowest first", sort_cloth_desc: "Most clothing first", sort_pieces_desc: "Most pieces first",
      f_cloth_any: "Any", f_cloth_hi: "40% or more", f_cloth_lo: "Under 20%", f_man_any: "Any", f_man_item: "With item list", f_man_none: "Unmanifested",
      mix_h: "What's in it (by pieces)", mix_note: "Pieces per category, estimated from each item description. Retail value ≠ resale price.",
      pct_note: "% of retail = truckload price ÷ retail value of the manifest. Unmanifested pallets are not in this %.",
      items_h: "Item list", items_search: "Search items", items_search_ph: "Item or UPC", items_sort: "Sort", items_loading: "Loading the item list…", items_error: "Could not load the item list. Ask for it on WhatsApp.",
      isort_value: "Total retail", isort_unit: "Unit retail", isort_qty: "Quantity", isort_az: "A–Z",
      dl_csv: "Download manifest (CSV)", i_item: "Item", i_qty: "Qty", i_unit: "Unit retail", i_ext: "Total retail", i_showing: "Showing", i_of: "of", i_lines: "items", i_prev: "Previous", i_next: "Next", i_page: "Page", i_empty: "No items match your search.",
      items_sum: "item lines", unm_note: "This truck has no manifest: it is priced per pallet ($450 each) and there is no item list. Sold as it arrives.",
      list_sold: "The item list is only published while the load is available.",
      avail_h2: "Available now", avail_sub: "Real trucks we have today. Fixed price, pick up in Texas.", avail_none: "No trucks available right now. Message us on WhatsApp and we will tell you what lands this week.",
      samples_h2: "Sample loads", samples_sub: "Real trucks we already sold. They show what we source to order.",
      sample_honest: "Sample load. We source this to order, availability and final price confirmed before you pay.",
      sample_real: "Real truck, already sold", ask_price: "Ask for price", sample_wa: "I want a truck like this", reserve_short: "Reserve",
      cats_h: "We also source to order", cats_sub: "No sample on the site yet. Ask for price and availability.",
      cat_c_shoes: "Shoes", cat_c_elec: "Electronics", cat_c_home: "Home and furniture", cat_c_app: "Apparel", cat_c_hba: "Health and beauty",
      f_city: "Pickup city", sample_banner: "This is a sample load from a real truck we already sold.", sample_pickup: "Pickup: Texas, confirmed with your quote",
      sample_fine: "Availability and final price are confirmed on WhatsApp before you pay.", city_any: "All",
    },
  };

  /* ---------- state ---------- */
  let lang = "es";
  try { lang = localStorage.getItem("lpos.lang") || "es"; } catch (e) {}
  if (lang !== "en") lang = "es"; // Spanish-first default; EN only when the buyer chose it
  let DATA = null;
  /* ONE price setting: data/loads.json "pricing": {"flat_usd": 13000} (or null = "Ask for volume price"). Nothing else on the site holds a price. */
  const flatOf = (d) => (d && d.pricing && d.pricing.flat_usd) || null;
  const flatUsd = () => (DATA && DATA.pricing && DATA.pricing.flat_usd) || null;
  const pricePhrase = () => flatUsd() ? "USD " + new Intl.NumberFormat("en-US").format(flatUsd()) + (lang === "es" ? " + flete" : " + shipping") : (lang === "es" ? "Pida precio por volumen" : "Ask for volume price");
  const priceParen = () => flatUsd() ? " (" + pricePhrase() + ")" : "";
  const t = (k) => ((T[lang] && T[lang][k]) || T.es[k] || k).replace("{p}", pricePhrase());
  const pk = (l) => (l && l.location && l.location.city === "San Antonio") ? (lang === "es" ? "Área de San Antonio, TX" : "San Antonio, TX area") : t("pickup_label");
  const L = (obj) => (obj && typeof obj === "object" ? (obj[lang] || obj.es || "") : (obj || ""));
  const priceTxt = (l) => l.price_pickup == null ? t(l.listing === "sample" ? "ask_price" : "price_tbd") : (l.price_pickup % 1 ? money2(l.price_pickup) : money(l.price_pickup));
  const money = (n) => n == null ? "—" : new Intl.NumberFormat(lang === "es" ? "es-MX" : "en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
  const num = (n) => n == null ? "—" : new Intl.NumberFormat(lang === "es" ? "es-MX" : "en-US").format(n);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (iso) => iso ? new Date(iso + "T12:00:00").toLocaleDateString(lang === "es" ? "es-MX" : "en-US", { day: "numeric", month: "short" }) : "";

  function applyStatic() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  }

  function setLang(l) {
    lang = l === "en" ? "en" : "es";
    try { localStorage.setItem("lpos.lang", lang); } catch (e) {}
    render();
  }

  /* ---------- contact links ---------- */
  /* UTM + A/B variant captured on oferta.html (ads landing) and stored under "lpos.utm" —
     appended here so every WhatsApp/email CTA on the site (reserve, buy, quote, waitlist, contact)
     carries the same campaign reference once a visitor has landed from an ad. */
  const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];
  function getUtm() { try { return JSON.parse(localStorage.getItem("lpos.utm") || "null") || {}; } catch (e) { return {}; } }
  /* First-touch capture on ANY landing page: written once, never overwritten by later visits. */
  (function () {
    try {
      const qs = new URLSearchParams(location.search), u = {};
      UTM_KEYS.forEach((k) => { if (qs.get(k)) u[k] = qs.get(k); });
      if (Object.keys(u).length && !UTM_KEYS.some((k) => getUtm()[k])) {
        u.ts = new Date().toISOString(); u.landing = location.pathname;
        localStorage.setItem("lpos.utm", JSON.stringify(u));
      }
    } catch (e) {}
  })();
  function utmSuffix() {
    const u = getUtm();
    const ref = [u.utm_source, u.utm_campaign, u.utm_content].filter(Boolean).join("/");
    const ids = ["gclid", "fbclid"].filter((k) => u[k]).map((k) => k + "=" + u[k]).join(" ");
    const all = [ref, ids].filter(Boolean).join(" ");
    return all ? "\n[ref: " + all + "]" : "";
  }
  function waLink(text) { return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text + utmSuffix()); }
  function mailLink(subject, body, email) { return "mailto:" + (email || DATA.contact.email) + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body + utmSuffix()); }

  function fillContact() {
    const c = DATA.contact;
    document.querySelectorAll("[data-wa]").forEach((a) => { a.href = waLink(a.dataset.wa || (lang === "es" ? "Hola, vi su sitio de cargas." : "Hi, I saw your loads site.")); a.target = "_blank"; a.rel = "noopener"; });
    document.querySelectorAll("[data-tel]").forEach((a) => { a.href = "tel:+19569966545"; a.textContent = c.phone_display; });
    document.querySelectorAll("[data-mail]").forEach((a) => { a.href = "mailto:" + c.email; a.textContent = c.email; });
    document.querySelectorAll("[data-addr]").forEach((el) => { el.textContent = c.address; });
    document.querySelectorAll("[data-hours]").forEach((el) => { el.textContent = L(c.hours); });
  }

  /* ---------- cards ---------- */
  const sampleOf = (load) => (DATA.sample_trucks && DATA.sample_trucks[load.sample]) || null;
  function photoBlock(load, cls) {
    if (load.photos && load.photos.length) {
      const p = load.photos[0];
      return `<img src="${esc(p.src)}" alt="${esc(L(p.alt))}" loading="lazy" width="1600" height="1200">`;
    }
    const sm = sampleOf(load);
    if (sm && sm.photos.length) {
      const p = sm.photos[(load.cover || 0) % sm.photos.length];
      return `<img src="${esc(p.src)}" alt="${esc(t("sample_note_card"))}: ${esc(L(p.alt))}" loading="lazy" width="1600" height="1200"><span class="pill pill-warn sample-badge">${esc(t("sample_badge"))}</span>`;
    }
    if (sm) {
      return `<div class="ph-placeholder" role="img" aria-label="${esc(t("photo_next_h"))}"><div><b>${esc(t("photo_next_h"))} — ${esc(load.retailer)}</b>${esc(t("photo_next_sub"))}</div></div>`;
    }
    return `<div class="ph-placeholder" role="img" aria-label="${esc(t("photo_pending"))}"><div><b>${esc(t("photo_pending"))}</b>${esc(t("photo_pending_sub"))}</div></div>`;
  }
  function statusPill(load) {
    if (load.listing === "sample") return `<span class="pill pill-warn">${esc(t("sample_badge"))}</span>`;
    const k = "status_" + load.status;
    const cls = load.status === "available" ? "pill-live" : load.status === "pending" ? "pill-warn" : "pill-sold";
    return `<span class="pill ${cls}">${esc(t(k))}</span>`;
  }
  /* Marketplace-style lot card: price / retail value / % of retail up front, then pieces + pallets + category mix. */
  const MIX = [["clothing", "mix_clothing"], ["gm", "mix_gm"], ["hba", "mix_hba"], ["food", "mix_food"], ["other", "mix_other"]];
  const pct1 = (n) => (Math.round(n * 10) / 10).toLocaleString(lang === "es" ? "es-MX" : "en-US", { minimumFractionDigits: 0, maximumFractionDigits: 1 }) + "%";
  const pct2 = (n) => n.toLocaleString(lang === "es" ? "es-MX" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "%";
  function mixParts(st) {
    if (!st || !st.pieces) return null;
    let m = st.mix;
    if (!m) m = { clothing: st.clothing_pieces, other: st.pieces - st.clothing_pieces };
    else if (m.unclassified) { m = Object.assign({}, m, { other: m.unclassified }); delete m.unclassified; }
    return MIX.filter(([k]) => m[k] > 0).map(([k, lab]) => ({ k, lab, n: m[k], pct: 100 * m[k] / st.pieces }));
  }
  function mixBar(st, legend) {
    const parts = mixParts(st);
    if (!parts) return "";
    const txt = parts.map((p) => `${t(p.lab)} ${pct1(p.pct)}`).join(", ");
    return `<div class="mix"><div class="mixbar" role="img" aria-label="${esc(txt)}">${parts.map((p) => `<i class="mx-${p.k}" style="width:${p.pct.toFixed(2)}%"></i>`).join("")}</div>${legend ? `<ul class="mixleg">${parts.map((p) => `<li><i class="mx-${p.k}"></i>${esc(t(p.lab))} <b>${esc(pct1(p.pct))}</b></li>`).join("")}</ul>` : ""}</div>`;
  }
  function statBlock(load) {
    const st = load.stats;
    const pr = (cls, lab, val) => `<div class="st ${cls}"><dt>${esc(t(lab))}</dt><dd>${val}</dd></div>`;
    if (!st || !st.pieces) return `<dl class="stats stats-2">${pr("st-price", "st_price", esc(priceTxt(load)))}${pr("", "st_pallets", esc(load.pallets || "—"))}</dl>`;
    if (st.pct_retail == null) return `<dl class="stats stats-2">${pr("st-price", "st_price", esc(priceTxt(load)))}${pr("", "st_retail", esc(money(st.retail)))}</dl>`; /* sample with no set price: no % of retail */
    return `<dl class="stats">${pr("st-price", "st_price", esc(priceTxt(load)))}${pr("st-pct", "st_pct", esc(pct2(st.pct_retail)))}${pr("st-retail", "st_retail", esc(money(st.retail)))}</dl>`;
  }
  const sampleText = (l) => (lang === "es" ? "Hola, quiero un camión como la carga de muestra " : "Hi, I want a truck like sample load ") + l.id + (lang === "es" ? ". ¿Qué tienen y a qué precio?" : ". What do you have and at what price?");
  const showPickup = (l) => l.location && l.location.city === "San Antonio";
  const buyText = (l) => (lang === "es" ? "Hola, quiero comprar la carga " : "Hi, I want to buy load ") + l.id + priceParen() + ".";
  function card(load) {
    const st = load.stats, isS = load.listing === "sample";
    const href = "load.html?id=" + encodeURIComponent(load.id);
    const pal = st ? st.pallets_total : load.pallets;
    const palTxt = pal ? `${num(pal)} ${t("pallets_l")}${st && st.pallets_unmanifested ? ` (${num(st.pallets_unmanifested)} ${t("pallets_unm")})` : ""}` : "";
    const cell = (h) => h ? `<span>${h}</span>` : "";
    const meta = st && st.pieces
      ? cell(`<b>${num(st.pieces)}</b> ${esc(t("pcs"))}`) + cell(palTxt && `<b>${esc(palTxt)}</b>`) + cell(st.price_per_piece != null && !isS ? `<b>${esc(money2(st.price_per_piece))}</b> ${esc(t("per_piece"))}` : "")
      : cell(load.units ? `<b>${num(load.units)}</b> ${esc(t("pcs"))}` : "") + cell(palTxt && `<b>${esc(palTxt)}</b>`);
    const where = showPickup(load) ? `<div class="pickup">📍 ${esc(pk(load))}</div>` : "";
    const actions = isS
      ? `<p class="sample-line">${esc(t("sample_honest"))}</p>
        <div class="cta-row"><a class="btn btn-wa btn-sm" data-wa="${esc(sampleText(load))}" href="#">${esc(t("sample_wa"))}</a><a class="btn btn-line btn-sm" href="${href}#manifest">${esc(t("see_manifest"))}</a></div>`
      : `<div class="cta-row"><a class="btn btn-red btn-sm" href="${href}#reserve">${esc(t("reserve_short"))}</a><a class="btn btn-wa btn-sm" data-wa="${esc(buyText(load))}" href="#">${esc(t("buy_wa"))}</a></div>
        <a class="manlink" href="${href}#manifest">${esc(t("see_manifest"))} →</a>`;
    return `<article class="card lot${isS ? " is-sample" : ""}">
      <a class="ph" href="${href}" aria-label="${esc(L(load.title))}">${photoBlock(load)}
        <div class="tags">${statusPill(load)}</div>
      </a>
      <div class="body">
        <div class="retailer">${isS ? esc(t("sample_real")) : esc(load.retailer)} · ${esc(t("ref"))} ${esc(load.id)}</div>
        <h3><a href="${href}" style="text-decoration:none">${esc(L(load.title))}</a></h3>
        ${statBlock(load)}
        ${mixBar(st, true)}
        <div class="lotmeta">${meta}</div>
        ${where}
        ${actions}
      </div>
    </article>`;
  }
  function shipLine(load, href) {
    return load.freight_control === "seller"
      ? `🚚 <a href="${href}#quote">${esc(t("ship_seller"))}</a>`
      : `📍 ${esc(t("ship_pickup"))} ${esc(pk(load))} · <a href="${href}#quote">${esc(t("quote"))}</a>`;
  }
  function money2(n) { return new Intl.NumberFormat(lang === "es" ? "es-MX" : "en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n); }
  function isBorderPickup(load) { return false; } // pickup city unconfirmed per load; generic Texas copy only

  // R3754: empty-inventory state. Shown only when no load is "available".
  // Generic load types below the standing offer: no prices, no retailer names, no order numbers.
  function sourcingNext() {
    const es = lang === "es";
    const items = es ? [
      ["Tráiler completo", "Mercancía general", "Hogar, juguetes, almacenaje y artículos variados. Entre 22 y 26 tarimas, entrega en el Valle de Texas."],
      ["Tráiler completo", "Mixto con manifiesto", "Tráiler con lista de piezas por tarima, para comprar sabiendo qué trae. Entre 23 y 27 tarimas."],
      ["Tarimas sueltas", "Ropa y calzado", "Lotes de 2 a 10 tarimas de ropa, ropa infantil y zapatos, vendidos por pieza o por tarima."]
    ] : [
      ["Full truckload", "General merchandise", "Home, toys, storage and assorted items. 22 to 26 pallets, delivered in the Rio Grande Valley."],
      ["Full truckload", "Mixed, with manifest", "A truckload with a per-pallet item list, so you buy knowing what is inside. 23 to 27 pallets."],
      ["Loose pallets", "Clothing and shoes", "Lots of 2 to 10 pallets of apparel, kids wear and shoes, sold by the piece or by the pallet."]
    ];
    const head = es ? "También estamos buscando:" : "We are also sourcing:";
    const tag = es ? "En búsqueda" : "Sourcing";
    const note = es ? "Aún no son ofertas ni tienen precio. Las cargas se venden rápido: deje su WhatsApp y le avisamos antes de publicarlas." : "These are not offers yet and have no price. Loads sell fast: leave your WhatsApp and we message you before they are posted.";
    const cta = es ? "Avíseme de la próxima carga" : "Notify me of the next load";
    // 12-08: standing offer (Juan's flat list price, 11-20: $13,000 + shipping per big-box truckload). Sell first: buyer picks from the
    // manifests we send on WhatsApp, pays in full, then the truck is his. No specific truck is promised here.
    const o = es ? {
      k: "Oferta permanente", h: "Tráiler completo de gran tienda de EE. UU.", price: flatUsd() ? "USD " + num(flatUsd()) : "Pida precio por volumen", per: flatUsd() ? "+ flete, por tráiler" : "",
      pts: ["21 a 27 tarimas, normalmente 9,000 a 18,000 piezas", "Devoluciones y sobrantes: ropa, juguetes, hogar, electrónicos y belleza (muchos tráileres traen 40% a 55% de ropa)", "Le mandamos los manifiestos de los tráileres disponibles esta semana; usted escoge", "Es suyo cuando su pago completo llega al banco. Recoja en Texas o le cotizamos flete en EE. UU."],
      wa: "Hola, quiero ver los manifiestos de los tráileres disponibles esta semana" + priceParen() + ".", cta: "Pedir manifiestos por WhatsApp", call: "Llamar"
    } : {
      k: "Standing offer", h: "Full truckload from a major US big-box retailer", price: flatUsd() ? "USD " + num(flatUsd()) : "Ask for volume price", per: flatUsd() ? "+ shipping, per truckload" : "",
      pts: ["21 to 27 pallets, usually 9,000 to 18,000 pieces", "Returns and overstock: clothing, toys, home, electronics and beauty (many trucks run 40% to 55% clothing)", "We send you the manifests of the trucks available this week; you pick one", "It is yours once your full payment lands. Pick up in Texas or we quote US freight."],
      wa: "Hi, please send the manifests of the trucks available this week" + priceParen() + ".", cta: "Get manifests on WhatsApp", call: "Call"
    };
    const offer = `<article class="offer-card"><div><span class="pill pill-live">${o.k}</span><h3>${o.h}</h3><div class="offer-price">${o.price} <small>${o.per}</small></div></div>
      <ul>${o.pts.map((x) => `<li>${x}</li>`).join("")}</ul>
      <div class="offer-cta"><a class="btn btn-wa" href="${waLink(o.wa)}" target="_blank" rel="noopener">${o.cta}</a><a class="btn btn-line" href="tel:+19569966545">${o.call} +1 (956) 996-6545</a></div></article>`;
    return `<div class="sourcing">${offer}<p class="sourcing-head">${head}</p><div class="sourcing-grid">` +
      items.map((i) => `<article class="src-card"><span class="pill pill-warn">${tag}</span><div class="src-kind">${i[0]}</div><h3>${i[1]}</h3><p>${i[2]}</p></article>`).join("") +
      `</div><p class="sourcing-note">${note}</p>
      <form class="form notify-form" novalidate>
        <label>${esc(t("notify_email"))}<input type="email" name="email" required placeholder="tu@email.com" autocomplete="email"></label>
        <button class="btn btn-red" type="submit">${esc(cta)}</button>
      </form>
      <div class="notify-out"></div></div>`;
  }

  /* Marketplace toolbar: sort + clothing mix + manifest filter. State lives across language toggles. */
  const view = { sort: "new", cloth: "any", man: "any", city: "any" };
  function filterLoads(live) {
    let r = live.filter((l) => {
      const st = l.stats;
      if (view.cloth === "hi" && !(st && st.clothing_pct >= 40)) return false;
      if (view.cloth === "lo" && !(st && st.clothing_pct < 20)) return false;
      if (view.city !== "any" && (l.location && l.location.city) !== view.city) return false;
      if (view.man === "item" && l.manifest_status !== "itemized") return false;
      if (view.man === "none" && l.manifest_status !== "unmanifested") return false;
      return true;
    });
    const key = { price_asc: (l) => l.price_pickup, price_desc: (l) => -l.price_pickup, pct_asc: (l) => l.stats && l.stats.pct_retail, cloth_desc: (l) => l.stats && -l.stats.clothing_pct, pieces_desc: (l) => l.stats && -l.stats.pieces }[view.sort];
    if (key) r = r.map((l, i) => [l, i]).sort((a, b) => { const x = key(a[0]), y = key(b[0]); if (x == null && y == null) return a[1] - b[1]; if (x == null) return 1; if (y == null) return -1; return x - y || a[1] - b[1]; }).map((p) => p[0]);
    else r = r.map((l, i) => [l, i]).sort((a, b) => (b[0].listed || "").localeCompare(a[0].listed || "") || (!!(b[0].stats && b[0].stats.pieces) - !!(a[0].stats && a[0].stats.pieces)) || a[1] - b[1]).map((p) => p[0]);
    return r;
  }
  function renderTools(live, grid) {
    const host = document.getElementById("loads-tools");
    const cities = [...new Set(live.map((l) => l.location && l.location.city).filter(Boolean))].sort();
    const paint = () => {
      const r = filterLoads(live);
      grid.innerHTML = r.length ? r.map(card).join("") : `<div class="empty">${esc(t("tools_none"))}</div>`;
      const c = document.getElementById("loads-count");
      if (c) c.textContent = ""; /* no public count of available loads */
    };
    if (host) {
      const opt = (v, cur, k) => `<option value="${v}"${v === cur ? " selected" : ""}>${esc(t(k))}</option>`;
      host.innerHTML = `<label>${esc(t("tools_sort"))}<select data-v="sort">${[["new", "sort_new"], ["price_asc", "sort_price_asc"], ["price_desc", "sort_price_desc"], ["pct_asc", "sort_pct_asc"], ["cloth_desc", "sort_cloth_desc"], ["pieces_desc", "sort_pieces_desc"]].map(([v, k]) => opt(v, view.sort, k)).join("")}</select></label>
        <label>${esc(t("tools_clothing"))}<select data-v="cloth">${[["any", "f_cloth_any"], ["hi", "f_cloth_hi"], ["lo", "f_cloth_lo"]].map(([v, k]) => opt(v, view.cloth, k)).join("")}</select></label>
        ${cities.length > 1 ? `<label>${esc(t("f_city"))}<select data-v="city">${opt("any", view.city, "city_any")}${cities.map((c) => `<option value="${esc(c)}"${c === view.city ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></label>` : ""}
        <label>${esc(t("tools_manifest"))}<select data-v="man">${[["any", "f_man_any"], ["item", "f_man_item"], ["none", "f_man_none"]].map(([v, k]) => opt(v, view.man, k)).join("")}</select></label>
        <span class="tools-count" id="loads-count" aria-live="polite"></span>
        <button type="button" class="btn btn-line btn-sm" data-reset>${esc(t("tools_reset"))}</button>`;
      host.querySelectorAll("select").forEach((el) => el.addEventListener("change", () => { view[el.dataset.v] = el.value; paint(); }));
      host.querySelector("[data-reset]").addEventListener("click", () => { view.sort = "new"; view.cloth = "any"; view.man = "any"; view.city = "any"; host.querySelectorAll("select").forEach((el) => { el.value = view[el.dataset.v]; }); paint(); });
    }
    paint();
  }

  function renderHome() {
    const g = document.getElementById("loads-grid");
    if (!g) return;
    const live = DATA.loads.filter((l) => l.status === "available");
    const tools = document.getElementById("loads-tools");
    if (live.length) { renderTools(live, g); tools.hidden = live.length < 2; } /* filters only once there is something to filter */
    else { if (tools) tools.hidden = true; g.innerHTML = `<div class="empty">${esc(t("avail_none"))} <a class="btn btn-wa btn-sm" data-wa="" href="#">WhatsApp</a></div>`; }
    renderSamples();
  }
  const SAMPLE_CATS = [["cat_c_shoes", "calzado", "shoes"], ["cat_c_elec", "electrónicos", "electronics"], ["cat_c_home", "hogar y muebles", "home and furniture"], ["cat_c_app", "ropa", "apparel"], ["cat_c_hba", "belleza y cuidado personal", "health and beauty"]];
  function renderSamples() {
    const g = document.getElementById("samples-grid");
    if (!g) return;
    const rows = DATA.loads.filter((l) => l.listing === "sample").sort((a, b) => (a.category_line === "bigbox" ? 0 : 1) - (b.category_line === "bigbox" ? 0 : 1));
    g.innerHTML = rows.map(card).join("");
    const c = document.getElementById("samples-cats");
    if (c) c.innerHTML = SAMPLE_CATS.map(([k, es, en]) => `<a class="btn btn-line btn-sm" data-wa="${esc(lang === "es" ? "Hola, quiero un camión de " + es + ". ¿Qué tienen y a qué precio?" : "Hi, I want a truck of " + en + ". What do you have and at what price?")}" href="#">${esc(t(k))}</a>`).join("");
  }

  /* ---------- per-load SEO: canonical/OG/meta + Product JSON-LD (page is client-rendered, so this fills in what the static <head> can't know) ---------- */
  function setMeta(sel, attr, val) { const el = document.querySelector(sel); if (el) el.setAttribute(attr, val); }
  function setLoadSeo(load) {
    const base = "https://www.lpros.biz/";
    const url = base + "load.html?id=" + encodeURIComponent(load.id);
    const desc = `${L(load.title)}. ${num(load.units)} unidades${load.pallets ? ", " + load.pallets + " tarimas" : ""}${load.price_pickup == null ? "" : ", " + priceTxt(load) + " recogiendo en Texas"}.`;
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[property="og:title"]', "content", `${L(load.title)} · ${load.id} · Liquidation Pros`);
    setMeta('meta[name="description"]', "content", desc);
    setMeta('meta[property="og:description"]', "content", desc);
    const img = (load.photos && load.photos[0]) || (sampleOf(load) && sampleOf(load).photos[0]);
    if (img) setMeta('meta[property="og:image"]', "content", base + img.src);
    let ld = document.getElementById("ld-product");
    if (!ld) { ld = document.createElement("script"); ld.type = "application/ld+json"; ld.id = "ld-product"; document.head.appendChild(ld); }
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "Product",
      name: L(load.title), sku: load.id, description: desc,
      brand: { "@type": "Brand", name: load.retailer },
      ...(img ? { image: base + img.src } : {}),
      offers: load.price_pickup == null || load.listing === "sample" ? undefined : {
        "@type": "Offer", url, priceCurrency: "USD", price: load.price_pickup,
        availability: load.status === "available" ? "https://schema.org/InStock" : (load.status === "on_hold" || load.status === "pending") ? "https://schema.org/OutOfStock" : "https://schema.org/SoldOut",
        itemCondition: "https://schema.org/UsedCondition",
        seller: { "@type": "Organization", name: "Liquidation Pros LLC" },
      },
    });
  }

  /* ---------- full FAQ page (preguntas.html) — verbatim from outputs/ads/FAQ_AND_ANSWERS_2026-09-07.md,
     auto-answer-OK items plus any answer with no [ASSUMPTION]/[SUPUESTO] placeholder. Grouped by topic. */
  const FAQS = [
    { topic: "manifests", q: { es: "¿El manifiesto es real o es genérico?", en: "Is the manifest real, or generic?" },
      a: { es: "Real — los manifiestos vienen de los datos reales del listado del minorista, no de una plantilla genérica. Los manifiestos pueden tener un pequeño margen de error, igual que en toda la industria — es estándar.",
             en: "Real — manifests come from the retailer's actual listing data, not a generic template. Manifests can still have small margin of error, same as every liquidator's — that's standard for this industry." } },
    { topic: "manifests", q: { es: "¿Puedo ver el manifiesto antes de pagar?", en: "Can I see the manifest before I pay?" },
      a: { es: "Sí — le enviamos el manifiesto para que revise el contenido y el valor estimado de venta al menudeo antes de comprometerse con una carga.",
             en: "Yes — we send the manifest so you can review contents and estimated retail value before you commit to a load." } },
    { topic: "pricing", q: { es: "¿El precio incluye el flete o es solo la mercancía?", en: "Does the price include freight, or is that separate?" },
      a: { es: "El precio de la mercancía y el flete se cotizan por separado — así puede elegir recoger usted mismo (en Texas) o que le coticemos el flete hasta su bodega en EE. UU. No enviamos a México. Le damos ambos números para que quede claro.",
             en: "Merchandise price and freight are quoted separately — that lets you choose your own pickup (in Texas) or have us quote freight to your US warehouse (we do not ship to Mexico). We'll give you both numbers so it's clear." } },
    { topic: "freight", q: { es: "¿Ustedes organizan el flete o solo venden la mercancía?", en: "Do you arrange freight, or do you only sell the merchandise?" },
      a: { es: "Las dos opciones — puede organizar su propio flete/recolección, o le cotizamos el flete usando costos reales recientes de esa ruta hasta su bodega en EE. UU.",
             en: "Both — you're welcome to arrange your own pickup/trucking, or we can quote freight for you based on real recent lane costs to get it to your US warehouse." } },
    { topic: "freight", q: { es: "¿Cuánto cuesta el flete desde Texas hasta mi bodega en EE. UU.?", en: "How much does freight cost from Texas to my US warehouse?" },
      a: { es: "Depende de la ruta, cantidad de tarimas, peso y si necesita rampa hidráulica. Mándenos por WhatsApp su destino y el tamaño de la carga y le damos un estimado basado en cargas recientes comparables — el costo final se confirma con la transportista antes de darle un número en firme.",
             en: "It depends on the lane, pallet count, weight, and whether you need a liftgate. Send us your destination and load size on WhatsApp and we'll give you an estimate based on comparable recent loads — final cost is confirmed with the carrier before you're quoted a firm number." } },
    { topic: "freight", q: { es: "¿Puedo usar mi propio transportista para recoger la carga?", en: "Can I use my own trucker to pick up the load?" },
      a: { es: "Sí — puede mandar su propio transportista a recoger en Texas. Solo confirme con nosotros la fecha/hora de recolección antes.",
             en: "Yes — you're welcome to send your own trucker for pickup in Texas. Just confirm the pickup date/time with us first." } },
    { topic: "freight", q: { es: "He tenido problemas con la transportista que ustedes usan — ¿qué pasa si el flete falla o se cancela?", en: "I've had problems with the carrier you use — what happens if freight fails or gets canceled?" },
      a: { es: "Nos tomamos en serio la confiabilidad de la transportista y estamos trabajando activamente en problemas de flete en algunas rutas. Avísenos de inmediato si una recolección se reprograma o se cae una cita y lo escalamos — es un problema conocido que estamos resolviendo activamente, no algo que vamos a ignorar.",
             en: "We take carrier reliability seriously and are actively working through freight issues on some lanes. Tell us right away if a pickup gets rescheduled or an appointment falls through and we'll escalate it — this is a known live issue we're actively fixing, not something we'll ignore." } },
    { topic: "pickup", q: { es: "¿Dónde recojo la mercancía?", en: "Where do I pick up the merchandise?" },
      a: { es: "Las cargas completas se recogen en San Antonio, TX, solo con tráiler (semi). También puede venir a nuestra tienda en Hidalgo, TX. Le confirmamos los detalles al reservar su carga.",
             en: "Full loads are picked up in San Antonio, TX, by semi truck only. You can also come to our store in Hidalgo, TX. We confirm the details when you reserve your load." } },
    { topic: "pickup", q: { es: "¿Necesito cita para recoger o puedo llegar directo?", en: "Do I need an appointment to pick up, or can I just show up?" },
      a: { es: "Por favor confirme una cita de recolección con nosotros primero por WhatsApp para tener la carga lista y el papeleo correcto preparado.",
             en: "Please confirm a pickup appointment with us first on WhatsApp so we have the load ready and the right paperwork prepared." } },
    { topic: "payment", q: { es: "¿Cómo confirmo que mi pago (Zelle/transferencia) ya fue recibido?", en: "How do I confirm my payment (Zelle/wire) was received?" },
      a: { es: "Mándenos por WhatsApp una captura de pantalla o el número de confirmación de su pago y lo verificamos y le confirmamos.",
             en: "Send us a screenshot or confirmation number of your payment on WhatsApp and we'll verify it and confirm back to you." } },
    { topic: "timing", q: { es: "¿Con qué frecuencia tienen cargas nuevas disponibles?", en: "How often do you have new loads available?" },
      a: { es: "Nos movemos rápido — no almacenamos inventario, así que las cargas rotan en cuestión de un día tras llegar. La disponibilidad depende de lo que esté entrando. Escríbanos por WhatsApp y le decimos qué hay disponible ahora mismo.",
             en: "We move fast — we don't warehouse inventory, so loads turn over roughly within a day of arrival. Availability depends on what's coming in. Message us on WhatsApp and we'll tell you what's available right now." } },
    { topic: "timing", q: { es: "¿Tienen mercancía disponible ahora mismo?", en: "Do you have merchandise available right now?" },
      a: { es: "Escríbanos por WhatsApp y le decimos exactamente qué tenemos disponible hoy — la disponibilidad cambia rápido porque no almacenamos las cargas.",
             en: "Message us on WhatsApp and we'll tell you exactly what's in and available today — availability changes fast since we don't warehouse loads." } },
    { topic: "border", q: { es: "¿Puedo recoger con mi propio transportista para ahorrar en flete?", en: "Can I pick up with my own carrier to save on freight?" },
      a: { es: "Sí. Las cargas completas se recogen en San Antonio, TX, solo con tráiler (semi). También puede venir a nuestra tienda en Hidalgo, TX. Usted recoge con su propio transportista; no organizamos flete ni cruce a México.",
             en: "Yes. Full loads are picked up in San Antonio, TX, by semi truck only. You can also come to our store in Hidalgo, TX. You pick up with your own carrier; we do not arrange freight or the border crossing into Mexico." } },
    { topic: "border", q: { es: "¿Qué necesito para cruzar la carga a México como exportador?", en: "What do I need to cross the load into Mexico as the exporter?" },
      a: { es: "Antes de que liberemos la carga tenga listo: identificación oficial del chofer, nombre de la transportista y placas del tractocamión/remolque, ventana de recolección confirmada, comprobante de pago recibido (wire o Zelle), RFC del exportador, pedimento de exportación o documento aduanal correspondiente, y una persona de contacto en sitio para firmar la lista de empaque.",
             en: "Before we release the load, have ready: official driver ID, carrier name and tractor/trailer plates, a confirmed pickup window, proof of payment received (wire or Zelle), exporter RFC, export pedimento or the corresponding customs document, and an on-site contact to sign the packing list." } },
  ];
  const FAQ_TOPICS = ["manifests", "pricing", "freight", "pickup", "border", "payment", "timing"];
  function renderFaqPage() {
    const root = document.getElementById("faqp-root");
    if (!root) return;
    root.innerHTML = FAQ_TOPICS.map((topic) => {
      const items = FAQS.filter((f) => f.topic === topic);
      if (!items.length) return "";
      return `<div class="faq-group" id="faq-${esc(topic)}"><h2>${esc(t("faqp_t_" + topic))}</h2><div class="faq">` +
        items.map((f) => `<details><summary>${esc(L(f.q))}</summary><p>${esc(L(f.a))}</p></details>`).join("") +
        `</div></div>`;
    }).join("");
    let ld = document.getElementById("ld-faq");
    if (!ld) { ld = document.createElement("script"); ld.type = "application/ld+json"; ld.id = "ld-faq"; document.head.appendChild(ld); }
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q.es, acceptedAnswer: { "@type": "Answer", text: f.a.es } })),
    });
  }

  /* ---------- load detail ---------- */
  /* Manifest block: category mix from the sheet + searchable, paged item list (data/manifests/<id>.json, fetched on demand). */
  function manifestBlock(load) {
    const st = load.stats, parts = mixParts(st);
    let h = "";
    if (parts) {
      h += `<h3 class="mh">${esc(t("mix_h"))}</h3>${mixBar(st, false)}<div class="table-wrap"><table class="mixtab"><thead><tr><th>${esc(t("cat"))}</th><th class="num">${esc(t("st_pieces"))}</th><th class="num">%</th></tr></thead><tbody>${parts.map((p) => `<tr><td><i class="mx-${p.k}"></i>${esc(t(p.lab + "_l"))}</td><td class="num">${num(p.n)}</td><td class="num">${esc(pct1(p.pct))}</td></tr>`).join("")}</tbody></table></div><p class="hint">${esc(t("mix_note"))}</p>`;
      h += `<p class="hint">${esc(t("pct_note"))}</p>`;
    }
    if (load.manifest_status === "itemized") h += `<h3 class="mh">${esc(t("items_h"))}</h3><div id="items-host" class="items" aria-live="polite"><p class="hint">${esc(t("items_loading"))}</p></div>`;
    else if (load.manifest_status === "unmanifested") h += `<div class="notice">${esc(t("unm_note"))}</div>`;
    else if (load.status !== "available") h += `<p class="hint">${esc(t("list_sold"))}</p>`;
    return h;
  }
  const itemsCache = {};
  const CAT_KEY = { clothing: "mix_clothing_l", shoes: "cat_shoes", gm: "mix_gm_l", hba: "mix_hba_l", food: "mix_food_l" };
  /* rows: [description, qty, unit retail, category, upc] */
  function initItemList(load) {
    const host = document.getElementById("items-host");
    if (!host || !load.manifest_file) return;
    const PER = 50;
    const SORTS = { unit: (a, b) => b[2] - a[2], low: (a, b) => a[2] - b[2], value: (a, b) => b[1] * b[2] - a[1] * a[2], qty: (a, b) => b[1] - a[1], az: (a, b) => a[0].localeCompare(b[0]) };
    const state = { q: "", sort: "unit", cat: "", min: 0, page: 0 };
    let rows = [];
    const opt = (v, label, cur) => `<option value="${v}"${String(cur) === String(v) ? " selected" : ""}>${esc(label)}</option>`;
    const results = () => {
      const needle = state.q.trim().toLowerCase();
      const r = rows.filter((x) => (!needle || x[0].toLowerCase().includes(needle) || x[4].includes(needle)) && (!state.cat || x[3] === state.cat) && x[2] >= state.min).sort(SORTS[state.sort]);
      const pages = Math.max(1, Math.ceil(r.length / PER));
      state.page = Math.min(state.page, pages - 1);
      const slice = r.slice(state.page * PER, (state.page + 1) * PER);
      host.querySelector("[data-res]").innerHTML = `<p class="hint" role="status">${num(r.length)} ${esc(t("items_sum"))} · ${num(r.reduce((n, x) => n + x[1], 0))} ${esc(t("pcs"))}</p>
        ${slice.length ? `<div class="table-wrap"><table class="itab"><thead><tr><th>${esc(t("i_item"))}</th><th class="num">${esc(t("i_qty"))}</th><th class="num">${esc(t("i_unit"))}</th><th class="num c-unit">${esc(t("i_ext"))}</th></tr></thead><tbody>${slice.map((x) => `<tr><td>${esc(x[0])}<small>${esc(t(CAT_KEY[x[3]]))}${x[4] ? " · UPC " + esc(x[4]) : ""}</small></td><td class="num">${num(x[1])}</td><td class="num">${esc(money2(x[2]))}</td><td class="num c-unit">${esc(money2(x[1] * x[2]))}</td></tr>`).join("")}</tbody></table></div>
        <div class="pager"><button type="button" class="btn btn-line btn-sm" data-pg="-1"${state.page === 0 ? " disabled" : ""}>← ${esc(t("i_prev"))}</button><span>${esc(t("i_page"))} ${num(state.page + 1)} ${esc(t("i_of"))} ${num(pages)}</span><button type="button" class="btn btn-line btn-sm" data-pg="1"${state.page >= pages - 1 ? " disabled" : ""}>${esc(t("i_next"))} →</button></div>` : `<p class="empty">${esc(t("i_empty"))}</p>`}`;
      host.querySelectorAll("[data-pg]").forEach((btn) => btn.addEventListener("click", () => { state.page += Number(btn.dataset.pg); results(); host.scrollIntoView({ block: "start" }); }));
    };
    const draw = (data) => {
      rows = data.items;
      host.innerHTML = `<div class="itools"><label class="grow">${esc(t("items_search"))}<input type="search" data-k="q" placeholder="${esc(t("items_search_ph"))}" autocomplete="off"></label>
        <label>${esc(t("f_cat"))}<select data-k="cat">${opt("", t("f_all"), state.cat)}${Object.keys(CAT_KEY).filter((c) => rows.some((x) => x[3] === c)).map((c) => opt(c, t(CAT_KEY[c]), state.cat)).join("")}</select></label>
        <label>${esc(t("f_min"))}<select data-k="min">${opt(0, t("f_all"), 0)}${[10, 25, 50, 100].map((v) => opt(v, "$" + v + "+", state.min)).join("")}</select></label>
        <label>${esc(t("items_sort"))}<select data-k="sort">${[["unit", "isort_unit"], ["low", "isort_low"], ["value", "isort_value"], ["qty", "isort_qty"], ["az", "isort_az"]].map((o) => opt(o[0], t(o[1]), state.sort)).join("")}</select></label></div><div data-res></div>`;
      host.querySelectorAll("[data-k]").forEach((el) => el.addEventListener("input", () => { state[el.dataset.k] = el.dataset.k === "min" ? Number(el.value) : el.value; state.page = 0; results(); }));
      results();
      const dl = document.createElement("button");
      dl.type = "button"; dl.className = "btn btn-line btn-sm"; dl.textContent = "⬇ " + t("dl_csv");
      dl.addEventListener("click", () => {
        const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
        const csv = [[t("i_item"), t("i_cat"), "UPC", t("i_qty"), t("i_unit"), t("i_ext")]].concat(rows.map((x) => [x[0], t(CAT_KEY[x[3]]), x[4], x[1], x[2].toFixed(2), (x[1] * x[2]).toFixed(2)])).map((r) => r.map(q).join(",")).join("\r\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
        a.download = "manifest_" + load.id + ".csv";
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      });
      host.insertBefore(dl, host.querySelector("[data-res]"));
    };
    const p2 = itemsCache[load.manifest_file] || (itemsCache[load.manifest_file] = fetch(load.manifest_file).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
    p2.then(draw).catch(() => { delete itemsCache[load.manifest_file]; host.innerHTML = `<div class="notice">${esc(t("items_error"))}</div>`; });
  }
  function renderDetail() {
    const id = new URLSearchParams(location.search).get("id");
    const root = document.getElementById("detail");
    if (!root) return;
    const load = DATA.loads.find((l) => l.id === id);
    if (!load) { root.innerHTML = `<div class="main"><div class="notice">${esc(t("sold_banner"))} <a href="index.html#loads">${esc(t("nav_loads"))} →</a></div></div>`; return; }
    document.title = `${L(load.title)} · ${load.id} · Liquidation Pros`;
    setLoadSeo(load);
    const perUnit = load.units && load.price_pickup ? load.price_pickup / load.units : null;
    const condKey = "cond_" + load.condition_code;
    const sm = sampleOf(load);
    const isSample = !(load.photos && load.photos.length) && sm && sm.photos.length;
    const pics = isSample ? sm.photos : load.photos;
    const gallery = (arr) => `<div class="gallery" id="gallery" aria-label="${esc(t("photos_h"))}">${arr.map((p, i) => `<figure id="ph${i}"><img src="${esc(p.src)}" alt="${esc(L(p.alt))}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="1600" height="1200"><figcaption>${esc(L(p.alt))}</figcaption></figure>`).join("")}</div>
         <div class="thumbs">${arr.map((p, i) => `<button type="button" data-ph="${i}" aria-current="${i === 0}" aria-label="${lang === "es" ? "Foto" : "Photo"} ${i + 1}"><img src="${esc(p.src)}" alt="" loading="lazy"></button>`).join("")}</div>`;
    const nextTrailerCard = `<div class="gallery"><figure><div class="ph-placeholder"><div><b>${esc(t("photo_next_h"))} — ${esc(load.retailer)}</b>${esc(t("photo_next_sub"))}<br><a class="btn btn-red btn-sm" data-wa="${esc((lang === "es" ? "Hola, quiero fotos del próximo tráiler " : "Hi, I'd like photos of the next ") + load.retailer + (lang === "es" ? "" : " trailer"))}" href="#" style="margin-top:.5rem;display:inline-block">${esc(t("photo_next_cta"))}</a></div></figure></div>`;
    const sampleVideos = (isSample && sm.videos && sm.videos.length)
      ? `<div class="gallery sample-videos">${sm.videos.map((v) => `<figure><video controls preload="metadata" playsinline src="${esc(v.src)}"></video><figcaption>${esc(L(v.alt))}</figcaption></figure>`).join("")}</div>`
      : "";
    const photos = pics && pics.length
      ? (isSample ? `<div class="sample-head"><span class="pill pill-warn">${esc(L(sm.label))}</span><span>${esc(L(sm.note))}</span></div>` : "") + gallery(pics) + sampleVideos
      : (sm ? nextTrailerCard : `<div class="gallery"><figure><div class="ph-placeholder"><div><b>${esc(t("photo_pending"))}</b>${esc(t("photo_pending_sub"))}</div></div></figure></div>`);
    /* video slot: set load.video = {src, poster} in loads.json and it renders here */
    const video = load.video && load.video.src
      ? `<section class="block"><h2>${esc(t("video_h"))}</h2><video controls muted playsinline preload="none" poster="${esc(load.video.poster || "")}" src="${esc(load.video.src)}" width="1600" height="900"></video></section>` : "";

    let manifest;
    const st = load.stats;
    if (st && (st.pieces || st.pallets_unmanifested)) {
      const catTab = load.manifest && load.manifest.length ? `<h3 class="mh">${esc(t("cat"))}</h3><div class="table-wrap"><table><thead><tr><th>${esc(t("cat"))}</th><th class="num">${esc(t("qty"))}</th><th class="num">${esc(t("retail"))}</th></tr></thead><tbody>${load.manifest.map((m) => `<tr><td>${esc(L(m.category))}</td><td class="num">${num(m.units)}</td><td class="num">${money(m.retail)}</td></tr>`).join("")}</tbody></table></div><p class="hint">${esc(t("retail_note"))}</p>` : "";
      manifest = manifestBlock(load) + catTab;
    } else if (load.manifest && load.manifest.length) {
      manifest = `<div class="table-wrap"><table><thead><tr><th>${esc(t("cat"))}</th><th class="num">${esc(t("qty"))}</th><th class="num">${esc(t("retail"))}</th><th>${esc(t("note"))}</th></tr></thead><tbody>${load.manifest.map((m) => `<tr><td>${esc(L(m.category))}</td><td class="num">${num(m.units)}</td><td class="num">${money(m.retail)}</td><td>${esc(L(m.note))}</td></tr>`).join("")}</tbody></table></div><p class="hint" style="color:var(--muted);font-size:.8rem;margin-top:.5rem">${esc(t("retail_note"))}</p>`;
    } else if (load.manifest_status === "csv_attached_in_zoho") {
      manifest = `<div class="notice">${esc(t("manifest_pending"))} <a data-wa="${esc((lang === "es" ? "Hola, me interesa el manifiesto de la carga " : "Hi, I'd like the manifest for load ") + load.id)}" href="#">WhatsApp →</a></div>`;
    } else {
      manifest = `<p style="color:var(--ink-2)">${esc(t("manifest_none"))}</p><div class="chips">${(load.categories_seen || []).map((c) => `<span>${esc(L(c))}</span>`).join("")}</div>`;
    }

    const isAvail = load.status === "available";
    const isSampleLoad = load.listing === "sample";
    const kvHtml = st && st.pieces ? `<div class="kv kv6">
          <div><span>${esc(t("st_price"))}</span><b>${esc(priceTxt(load))}</b></div>
          <div><span>${esc(t("st_retail"))}</span><b>${esc(money(st.retail))}</b></div>
          ${st.pct_retail != null ? `<div class="hl"><span>${esc(t("st_pct"))}</span><b>${esc(pct2(st.pct_retail))}</b></div>` : ""}
          <div><span>${esc(t("st_pieces"))}</span><b>${num(st.pieces)}</b></div>
          ${st.pallets_total ? `<div><span>${esc(t("st_pallets"))}</span><b>${num(st.pallets_total)}${st.pallets_unmanifested ? ` <small>(${num(st.pallets_unmanifested)} ${esc(t("pallets_unm"))})</small>` : ""}</b></div>` : ""}
          <div><span>${esc(t("st_clothing"))}</span><b>${esc(pct1(st.clothing_pct))}</b>${st.price_per_piece != null ? ` <small>${esc(money2(st.price_per_piece))} ${esc(t("per_piece"))}</small>` : ""}</div>
        </div>` : `<div class="kv">
          <div><span>${esc(t("units"))}</span><b>${num(load.units)}</b></div>
          <div><span>${esc(t("pallets"))}</span><b>${esc(load.pallets)}</b></div>
          <div><span>${esc(t("weight"))}</span><b>${load.weight_lb ? num(load.weight_lb) + " lb" : "—"}</b></div>
          <div><span>${esc(t("location"))}</span><b>${esc(pk(load))}</b></div>
        </div>`;
    const statsFirst = !!(st && st.pieces);
    root.innerHTML = `
      <div class="main">
        <div class="d-head">
          <div class="retailer">${esc(load.retailer)} · ${esc(L(load.program))}</div>
          <h1>${esc(L(load.title))}</h1>
          <div class="sub">${statusPill(load)} <span>${esc(t("ref"))} ${esc(load.id)}</span>${load.po ? `<span>· ${esc(load.po)}</span>` : ""}${isSampleLoad ? "" : `<span>· ${esc(t("listed"))} ${esc(fmtDate(load.listed))}</span>`}</div>
        </div>
        ${isSampleLoad ? `<div class="notice sample-notice" style="margin-bottom:1rem"><b>${esc(t("sample_honest"))}</b> ${esc(t("sample_banner"))}</div>` : !isAvail ? `<div class="notice" style="margin-bottom:1rem">${esc(load.status === "on_hold" ? t("hold_banner") : load.status === "pending" ? t("pending_banner") : t("sold_banner"))} <a href="index.html#waitlist">${esc(t("nav_waitlist"))} →</a></div>` : ""}
        ${statsFirst ? kvHtml : ""}
        ${isSampleLoad ? `<div class="top-buy"><a class="btn btn-wa" data-wa="${esc(sampleText(load))}" href="#">${esc(t("sample_wa"))}</a><a class="btn btn-line" href="#manifest">${esc(t("see_manifest"))}</a></div>` : ""}
        ${isAvail ? `<div class="top-buy"><a class="btn btn-wa" data-wa="${esc(buyText(load))}" href="#">${esc(t("buy_wa"))}</a><a class="btn btn-line" href="#manifest">${esc(t("see_manifest"))}</a></div>` : ""}
        ${photos}
        ${video}
        ${statsFirst ? "" : kvHtml}
        <section class="block" id="manifest"><h2>${esc(t("manifest_h"))}</h2>${manifest}</section>
        <section class="block"><h2>${esc(t("condition_h"))}</h2><div class="cond"><p><b>${esc(t(condKey))}.</b> ${esc(t(condKey + "_p"))}</p></div></section>
        <section class="block" id="quote"><h2>${esc(t("quote_h"))}</h2><div id="quote-widget"></div></section>
      </div>
      <aside class="side">
        <div class="buybox" id="reserve">
          <div class="p-main"><strong>${priceTxt(load)}</strong>${load.price_pickup == null ? "" : "<span>USD</span>"}</div>
          <div class="p-sub">${esc(isSampleLoad && load.price_pickup == null ? t("sample_pickup") : t("price_pickup"))}${perUnit ? ` · ${money2(perUnit)} ${esc(t("per_unit"))}` : ""}</div>
          <div class="opts">
            <div class="opt"><div><b>${esc(t("opt_pickup"))}</b><small>${esc(pk(load))}</small></div><div class="amt">${priceTxt(load)}</div></div>
            <div class="opt"><div><b>${esc(t("opt_delivered"))}</b><small>TX</small></div><div class="amt">${load.price_delivered ? money(load.price_delivered) : (lang === "es" ? "Cotizar" : "Quote")}</div></div>
          </div>
          ${isAvail ? `<div class="actions">
            <button class="btn btn-red" data-open="reserve">${esc(t("reserve"))}</button>
            <button class="btn btn-dark" data-open="buy">${esc(t("buy"))}</button>
            <a class="btn btn-line" href="#quote">${esc(t("quote"))}</a>
            <a class="btn btn-wa" data-wa="${esc((lang === "es" ? "Hola, me interesa la carga " : "Hi, I'm interested in load ") + load.id + " (" + L(load.title) + ")")}" href="#">WhatsApp</a>
          </div>` : isSampleLoad ? `<div class="actions"><a class="btn btn-wa" data-wa="${esc(sampleText(load))}" href="#">${esc(t("sample_wa"))}</a><a class="btn btn-line" href="#quote">${esc(t("quote"))}</a></div>` : `<div class="actions"><a class="btn btn-red" href="index.html#waitlist">${esc(t("hero_cta_wait"))}</a></div>`}
          <p class="fine">${isSampleLoad ? esc(t("sample_fine")) : esc(t("window_note")) + "<br>" + esc(t("fine_buybox"))}</p>
        </div>
      </aside>`;
    renderQuote(document.getElementById("quote-widget"), load);
    initItemList(load);
    if (location.hash === "#manifest") document.getElementById("manifest").scrollIntoView();
    const sticky = document.getElementById("sticky");
    if (sticky) {
      sticky.hidden = !(isAvail || isSampleLoad);
      sticky.innerHTML = `<div class="price">${priceTxt(load)}${load.price_pickup == null ? "" : `<small>${esc(t("price_pickup_short"))}</small>`}</div><a class="btn btn-wa" data-wa="${esc(isSampleLoad ? sampleText(load) : buyText(load))}" href="#">${esc(isSampleLoad ? t("sample_wa") : t("buy_wa"))}</a>`;
    }
    root.querySelectorAll("[data-ph]").forEach((b) => b.addEventListener("click", () => {
      document.getElementById("ph" + b.dataset.ph).scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
      root.querySelectorAll("[data-ph]").forEach((x) => x.setAttribute("aria-current", x === b));
    }));
    document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", async () => {
      const kind = b.dataset.open;
      if (kind === "reserve") {
        const session = window.LPOS_AUTH ? await window.LPOS_AUTH.getSession() : null;
        if (!session && window.LPOS_AUTH && window.LPOS_AUTH.getClient()) { openAuthDialog(load); return; } // login only when auth is configured; else straight to the reserve form
      }
      openDialog(kind, load);
    }));
    if (location.hash === "#reserve" && isAvail) setTimeout(async () => {
      const session = window.LPOS_AUTH ? await window.LPOS_AUTH.getSession() : null;
      if (session || !(window.LPOS_AUTH && window.LPOS_AUTH.getClient())) openDialog("reserve", load); else openAuthDialog(load);
    }, 200);
  }

  /* ---------- login / signup (gates the Reserve button; see js/auth.js) ---------- */
  function openAuthDialog(load) {
    const d = document.getElementById("dlg");
    let mode = "login";
    const render = () => {
      document.getElementById("dlg-title").textContent = t(mode === "login" ? "auth_login" : "auth_signup");
      document.getElementById("dlg-body").innerHTML = `
        <form class="form" id="f-auth" novalidate>
          <label>${esc(t("auth_email"))} *<input name="email" type="email" required autocomplete="email"></label>
          <label>${esc(t("auth_password"))} *<input name="password" type="password" required minlength="6" autocomplete="${mode === "login" ? "current-password" : "new-password"}"></label>
          <div id="auth-out"></div>
          <button class="btn btn-red btn-block" type="submit">${esc(t(mode === "login" ? "auth_login" : "auth_signup"))}</button>
          <p class="hint" style="margin-top:.6rem">${esc(t(mode === "login" ? "auth_no_account" : "auth_have_account"))} <a href="#" id="auth-switch">${esc(t(mode === "login" ? "auth_signup" : "auth_login"))}</a></p>
        </form>`;
      document.getElementById("auth-switch").addEventListener("click", (e) => { e.preventDefault(); mode = mode === "login" ? "signup" : "login"; render(); });
      const form = document.getElementById("f-auth");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const f = Object.fromEntries(new FormData(form).entries());
        const out = document.getElementById("auth-out");
        out.textContent = "";
        if (!window.LPOS_AUTH || !window.LPOS_AUTH.getClient()) {
          out.innerHTML = `<div class="notice">${esc(t("auth_not_ready"))}</div>`;
          return;
        }
        try {
          const res = mode === "login" ? await window.LPOS_AUTH.signIn(f.email, f.password) : await window.LPOS_AUTH.signUp(f.email, f.password);
          if (res.error) throw res.error;
          if (mode === "signup" && !res.data.session) { out.innerHTML = `<div class="notice">${esc(t("auth_check_email"))}</div>`; return; }
          openDialog("reserve", load);
        } catch (err) {
          out.innerHTML = `<div class="notice">${esc((err && err.message) || t("auth_error"))}</div>`;
        }
      });
    };
    render();
    d.showModal();
  }

  /* ---------- dialogs / forms (localStorage + WhatsApp/mailto) ---------- */
  function openDialog(kind, load) {
    if (!kind) return;
    const d = document.getElementById("dlg");
    const isQuote = kind === "quote", isBuy = kind === "buy";
    document.getElementById("dlg-title").textContent = t("dlg_" + kind);
    document.getElementById("dlg-body").innerHTML = `
      <form class="form" id="f-${kind}" novalidate>
        <div class="notice" style="background:var(--bg-2);border-left-color:var(--black)"><b>${esc(load.retailer)} · ${esc(load.id)}</b> · ${priceTxt(load)} ${esc(t("price_pickup_short"))}</div>
        <div class="row">
          <label>${esc(t("f_name"))} *<input name="name" required autocomplete="name"></label>
          <label>${esc(t("f_company"))}<input name="company" autocomplete="organization"></label>
        </div>
        <div class="row">
          <label>${esc(t("f_phone"))} *<input name="phone" type="tel" required autocomplete="tel" inputmode="tel"></label>
          <label>${esc(t("f_email"))}<input name="email" type="email" autocomplete="email"></label>
        </div>
        ${isQuote ? `<div class="row"><label>${esc(t("f_dest"))} *<input name="dest" required></label><label>${esc(t("f_zip"))}<input name="zip" inputmode="numeric"></label></div>`
          : `<label>${lang === "es" ? "Entrega" : "Delivery"}<select name="delivery"><option value="pickup">${esc(t("opt_pickup"))}</option><option value="delivered">${esc(t("opt_delivered"))}</option></select></label>`}
        ${kind === "reserve" ? `<label>${esc(t("f_offer"))}<input name="offer" inputmode="numeric" placeholder="${load.price_pickup || ""}"><span class="hint">${esc(t("f_offer_hint"))}</span></label>` : ""}
        <label>${esc(t("f_notes"))}<textarea name="notes"></textarea></label>
        <label class="check"><input type="checkbox" name="consent" required><span>${esc(t("f_consent"))}</span></label>
        <div id="dlg-out"></div>
        <button class="btn btn-red btn-block" type="submit">${esc(isBuy ? t("buy") : isQuote ? t("quote") : t("reserve"))}</button>
      </form>`;
    const form = document.getElementById("f-" + kind);
    addHoney(form);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const f = Object.fromEntries(new FormData(form).entries());
      const rec = { kind, load: load.id, ts: new Date().toISOString(), lang, ...f };
      saveLocal("lpos.requests", rec);
      const subject = `${t("dlg_" + kind)} · ${load.id}`;
      const body = [subject, `${load.retailer} · ${L(load.title)}`, `${t("price_pickup")}: ${priceTxt(load)}`, "",
        `${t("f_name")}: ${f.name}`, f.company ? `${t("f_company")}: ${f.company}` : null, `${t("f_phone")}: ${f.phone}`, f.email ? `${t("f_email")}: ${f.email}` : null,
        f.delivery ? `${lang === "es" ? "Entrega" : "Delivery"}: ${f.delivery === "pickup" ? t("opt_pickup") : t("opt_delivered")}` : null,
        f.dest ? `${t("f_dest")}: ${f.dest} ${f.zip || ""}` : null, f.offer ? `${t("f_offer")}: ${f.offer}` : null, f.notes ? `${t("f_notes")}: ${f.notes}` : null].filter(Boolean).join("\n");
      showSendLinks(document.getElementById("dlg-out"), subject, body);
    });
    d.showModal();
  }
  /* Server-side lead capture -> Zoho CRM Leads via CRM Web-to-Lead (no new paid account).
     ONE-TIME SETUP (Zoho CRM > Setup > Developer Space > Web Forms > Leads form > Generate): paste the generated form's
     action URL into LEAD_ENDPOINT and its hidden inputs (xnQsjsdp, xmIwtLD, actionType, returnURL) into LEAD_HIDDEN.
     Until set, nothing is sent (forms still save locally and open WhatsApp). Honeypot "website" (see addHoney) drops bots. */
  const LEAD_ENDPOINT = "https://crm.zoho.com/crm/WebToLeadForm";
  const LEAD_HIDDEN = { xnQsjsdp: "6c04bcbb155dafd7131cd32f2a8918ad2a0259cc208917fba20a6c2267aef4d3", xmIwtLD: "f361a53796c5122305d5f49d479ba39acab74b69c8d6d1460620faa0fa330c67081a64d4476b558bd07f4cd8dbe4b667", actionType: "TGVhZHM=", returnURL: "https://www.lpros.biz/" };
  /* Cloudflare Turnstile (bot check) -- OFF by default. Set enabled:true and paste the PUBLIC site key; never put the secret here.
     A static site cannot verify the token: the Worker/portal must call siteverify (see outputs/portal-design/INTERIM_GATE_NOTES.md). */
  const TURNSTILE = { enabled: false, siteKey: "TURNSTILE_SITE_KEY_PLACEHOLDER" };
  function addTurnstile(form) {
    if (!TURNSTILE.enabled || form.querySelector(".cf-turnstile")) return;
    const d = document.createElement("div"); d.className = "cf-turnstile ts-box"; d.dataset.sitekey = TURNSTILE.siteKey; form.insertBefore(d, form.querySelector("button[type=submit]"));
    if (!document.getElementById("ts-api")) { const sc = document.createElement("script"); sc.id = "ts-api"; sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js"; sc.async = true; sc.defer = true; document.head.appendChild(sc); }
  }
  /* Minimal client-side rate/backoff: <3s on the form = bot (silent), filled honeypot = bot (silent), 15s then 30s gaps between submits, max 3 per 10 min.
     Client-side only: it slows casual abuse, it does not stop a scripted client. */
  function submitGuard(form) {
    if ((form.elements.website && form.elements.website.value) || Date.now() - Number(form.dataset.t || 0) < 3000) return "bot";
    if (TURNSTILE.enabled && !(form.elements["cf-turnstile-response"] && form.elements["cf-turnstile-response"].value)) return "ts";
    const now = Date.now(); let a = [];
    try { a = JSON.parse(localStorage.getItem("lpos.rl") || "[]").filter((x) => now - x < 6e5); } catch (e) {}
    if (a.length >= 3 || (a.length && now - a[a.length - 1] < 15000 * Math.pow(2, a.length - 1))) return "rate";
    a.push(now); try { localStorage.setItem("lpos.rl", JSON.stringify(a)); } catch (e) {}
    return null;
  }
  function addHoney(form) {
    form.dataset.t = form.dataset.t || String(Date.now());
    if (form.querySelector('input[name="website"]')) return;
    const d = document.createElement("div");
    d.setAttribute("aria-hidden", "true");
    d.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden";
    d.innerHTML = '<label>Website<input name="website" tabindex="-1" autocomplete="off"></label>';
    form.appendChild(d);
  }
  function sendLead(key, rec) {
    if (!LEAD_ENDPOINT || key === "lpos.quotes" || rec.website) return;
    try {
      const u = getUtm(), first = String(rec.name || "").trim().split(/\s+/);
      const p = new URLSearchParams(LEAD_HIDDEN);
      p.set("Last Name", first.length > 1 ? first.slice(1).join(" ") : first[0] || "Sitio web");
      if (first.length > 1) p.set("First Name", first[0]);
      p.set("Company", rec.company || "Sitio web");
      if (rec.email) p.set("Email", rec.email);
      if (rec.phone) p.set("Mobile", rec.phone);
      if (rec.city || rec.dest) p.set("City", rec.city || rec.dest);
      p.set("Lead Source", "Web Download"); // picklist has no "Website"; the webform also tags every lead "website"
      p.set("Description", ["form: " + key.replace("lpos.", ""), "lang: " + rec.lang, rec.buy && "buy: " + rec.buy, rec.retailers && "wants: " + rec.retailers, rec.budget && "budget: " + rec.budget, rec.offer && "offer: " + rec.offer, rec.load && "load: " + rec.load, (rec.notes || rec.msg) && "notes: " + (rec.notes || rec.msg), "page: " + location.pathname, "utm: " + JSON.stringify(u), ...(rec.desc_extra || [])].filter(Boolean).join("\n"));
      fetch(LEAD_ENDPOINT, { method: "POST", mode: "no-cors", body: p, keepalive: true }).catch(() => {});
    } catch (e) {}
  }
  window.LPOS_sendLead = sendLead; // onboarding.html / exencion.html reuse the same CRM lead capture
  function saveLocal(key, rec) {
    sendLead(key, rec);
    try { const arr = JSON.parse(localStorage.getItem(key) || "[]"); arr.push(rec); localStorage.setItem(key, JSON.stringify(arr)); } catch (e) {}
  }
  /* Opens WhatsApp right after submit (inside the click gesture). If the browser blocks the popup the
     visible "Open WhatsApp to send" button is the fallback; the lead is also saved in localStorage. */
  function openWA(url) { try { const w = window.open(url, "_blank"); if (w) { w.opener = null; return true; } } catch (e) {} return false; }
  function showSendLinks(out, subject, body) {
    const wa = waLink(body), opened = openWA(wa);
    out.innerHTML = `<div class="notice ok" role="status"><p style="margin:0 0 .6rem">${esc(t(opened ? "form_saved" : "wa_blocked"))}</p>
      <div style="display:grid;gap:.5rem"><a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${esc(t("f_send_wa"))}</a><a class="btn btn-line" href="${mailLink(subject, body)}">${esc(t("f_send_mail"))}</a></div></div>`;
    out.scrollIntoView({ block: "nearest" });
  }

  // Simple email-only "notify me" capture for the empty-inventory state -- no
  // budget/qualification fields, unlike the full waitlist form. Same no-backend
  // pattern as every other form on this static site: saved locally, then the
  // visitor sends it themselves via WhatsApp or email. Re-bound on every
  // renderHome() call since the form is only in the DOM when there are 0
  // available loads (recreated by innerHTML each render).
  // One handler for every ".notify-form" on the page (the empty-inventory
  // form plus one per sold-out category card). Each form carries
  // data-category so we know which list a signup belongs to; output goes
  // to the next sibling ".notify-out". Bound once per form node -- the
  // empty-inventory form is recreated by innerHTML on every renderHome(),
  // but the category-card forms are static markup that would otherwise
  // get a duplicate listener on every language toggle re-render.
  function bindNotify() {
    document.querySelectorAll(".notify-form").forEach((form) => {
      if (form.dataset.bound) return;
      form.dataset.bound = "1";
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const f = Object.fromEntries(new FormData(form).entries());
        const category = form.dataset.category || "general";
        saveLocal("lpos.notify", { ts: new Date().toISOString(), lang, category, ...f });
        const catLabel = category === "retail_gm" ? (lang === "es" ? "mercancía general" : "general merchandise") : category === "ecommerce_returns" ? (lang === "es" ? "devoluciones de comercio electrónico" : "e-commerce returns") : (lang === "es" ? "próxima carga" : "next load");
        const subject = (lang === "es" ? `Avíseme: ${catLabel}` : `Notify me: ${catLabel}`) + " · Liquidation Pros";
        const body = `${subject}\n\n${t("notify_email")}: ${f.email}`;
        const out = form.nextElementSibling;
        if (out) showSendLinks(out, subject, body);
      });
    });
  }

  function bindWaitlist() {
    const form = document.getElementById("f-wait");
    if (form) form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const f = Object.fromEntries(new FormData(form).entries());
      saveLocal("lpos.waitlist", { ts: new Date().toISOString(), lang, ...f });
      const subject = t("dlg_wait") + " · Liquidation Pros";
      const body = [subject, "", `${t("f_name")}: ${f.name}`, f.company ? `${t("f_company")}: ${f.company}` : null, `${t("f_phone")}: ${f.phone}`, f.email ? `${t("f_email")}: ${f.email}` : null,
        `${t("f_city")}: ${f.city}`, `${t("f_retailers")}: ${f.retailers}`, f.budget ? `${t("f_budget")}: ${f.budget}` : null, f.notes ? `${t("f_notes")}: ${f.notes}` : null].filter(Boolean).join("\n");
      showSendLinks(document.getElementById("wait-out"), subject, body);
    });
    const cf = document.getElementById("f-contact");
    if (cf) cf.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!cf.reportValidity()) return;
      const f = Object.fromEntries(new FormData(cf).entries());
      saveLocal("lpos.contact", { ts: new Date().toISOString(), lang, ...f });
      const subject = (lang === "es" ? "Mensaje desde el sitio" : "Message from the site") + " · " + f.name;
      showSendLinks(document.getElementById("contact-out"), subject, `${f.name} (${f.phone})\n\n${f.msg}`);
    });
  }


  /* ---------- shipping quote ----------
     R-NOMXFREIGHT: LPOS picks up/ships within the US only -- it does not arrange or
     quote cross-border freight into Mexico, and this widget no longer shows an instant
     dollar estimate (it was derived from a handful of historical lanes that don't
     reflect current freight costs and actively misled buyers). It now only collects a
     destination ZIP + pallet count as reference for the official human-quoted
     WhatsApp/Freightquote path below. */
  function renderQuote(root, load) {
    if (!root) return;
    const loads = DATA.loads.filter((l) => l.status === "available");
    const sel = !load ? `<label>${esc(t("q_load"))}<select name="load"><option value="">${esc(t("q_any_load"))}</option>${loads.map((l) => `<option value="${esc(l.id)}">${esc(L(l.program))} \u00b7 ${esc(l.id)} \u00b7 TX</option>`).join("")}</select></label>` : "";
    root.innerHTML = `<form class="form quote" novalidate>
      ${sel}
      <div class="row">
        <label>${esc(t("q_dest"))} *<input name="dest" required inputmode="numeric" pattern="[0-9]{5}" maxlength="5" placeholder="78501" autocomplete="postal-code"><span class="hint">${esc(t("q_dest_hint"))}</span></label>
        <label>${esc(t("q_pallets"))}<input name="pallets" type="number" min="1" max="30" inputmode="numeric" value="${load && load.pallets ? esc(String(load.pallets).split(/[\u2013-]/).pop()) : 26}"></label>
      </div>
      <button class="btn btn-red" type="submit">${esc(t("q_btn"))}</button>
      <div id="q-out" aria-live="polite"></div></form>`;
    const form = root.querySelector("form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const f = Object.fromEntries(new FormData(form).entries());
      const ld = load || DATA.loads.find((l) => l.id === f.load) || null;
      const origin = ld ? ld.location.city : "Texas";
      const seller = ld ? ld.freight_control === "seller" : false;
      const out = form.querySelector("#q-out");
      let html = `<div class="notice">${esc(t("q_generic"))}</div>`;
      const summary = [`Liquidation Pros LLC \u00b7 ${t("q_official")}`, `Origin: ${origin}`, `Destination ZIP: ${f.dest}`, `Pallets: ${f.pallets} \u00b7 dry van 53' \u00b7 ~${ld && ld.weight_lb ? num(ld.weight_lb) : "30,000"} lb \u00b7 general merchandise`, ld ? `Load: ${ld.id}` : null].filter(Boolean).join("\n");
      const waText = (lang === "es" ? "Hola, quiero la cotizaci\u00f3n oficial de flete.\n" : "Hi, I'd like the official freight quote.\n") + summary;
      html += `<div class="official"><h3>${esc(t("q_official"))}</h3>` + (seller
        ? `<p>${esc(t("q_wa_p"))}</p><a class="btn btn-wa" href="${waLink(waText)}" target="_blank" rel="noopener">${esc(t("q_wa"))}</a>`
        : `<p>${esc(t("q_fq_p"))}</p><textarea readonly rows="5" id="q-sum">${esc(summary)}</textarea>
           <div class="cta-row"><button type="button" class="btn btn-line" id="q-copy">${esc(t("q_copy"))}</button><a class="btn btn-dark" href="${FREIGHTQUOTE_URL}" target="_blank" rel="noopener">${esc(t("q_fq"))}</a></div>
           <p style="margin-top:.8rem">${esc(t("q_wa_lpos_p"))}</p><a class="btn btn-wa" href="${waLink(waText)}" target="_blank" rel="noopener">WhatsApp</a>`) + `</div>`;
      out.innerHTML = html;
      const cp = out.querySelector("#q-copy");
      if (cp) cp.addEventListener("click", () => {
        const ta = out.querySelector("#q-sum"); ta.select();
        (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).catch(() => document.execCommand("copy")).finally(() => { cp.textContent = t("q_copied"); });
      });
      openWA(waLink(waText));
      saveLocal("lpos.quotes", { ts: new Date().toISOString(), lang, origin, dest: f.dest, pallets: f.pallets, load: ld ? ld.id : null });
      out.scrollIntoView({ block: "nearest" });
    });
  }


  /* ---------- lead capture (hero): localStorage + WhatsApp + mailto leads@ ---------- */

  /* Email signup (double opt-in). Posts to the same Zoho Web-to-Lead path; the consent record (exact text shown, language,
     timestamp) rides in Description. IP is not collected client-side. The confirmation email is a DRAFT a human sends (see outputs/email-system). */
  /* Reusable: any <form data-signup="SOURCE"> with the same fields works (e.g. data-signup="manifest-gate" for the gated-manifest account form).
     Also exposed as window.lposBindSignup(form). SOURCE becomes the tag/source line in the Zoho lead. */
  function bindSignup() { document.querySelectorAll("form[data-signup]").forEach(bindSignupForm); initSignupPop(); }
  function bindSignupForm(form) {
    if (!form || form.dataset.bound) return;
    form.dataset.bound = "1";
    const source = form.dataset.signup || "website-signup";
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const wa = form.elements.wa_optin, ph = form.elements.phone;
      ph.setCustomValidity(wa.checked && !ph.value.trim() ? t("su_err_wa") : "");
      if (!form.reportValidity()) return;
      const so = (form.closest(".mg-wall") && form.closest(".mg-wall").querySelector(".gate-out")) || form.querySelector(".signup-out");
      const g = submitGuard(form), done = t(source === "manifest-gate" ? "gate_done" : "su_done");
      if (g === "bot") { if (so) so.innerHTML = `<div class="notice ok" role="status">${esc(done)}</div>`; return; }
      if (g) { form.querySelector(".signup-out").innerHTML = `<div class="notice" role="alert">${esc(t(g === "ts" ? "ts_err" : "su_err_rate"))}</div>`; return; }
      const f = Object.fromEntries(new FormData(form).entries());
      const interests = [...form.querySelectorAll('input[name="interest"]:checked')].map((i) => i.value).join(",");
      const ts = new Date().toISOString();
      const waOk = !!(f.phone && wa.checked);
      const rec = { ts, lang, name: f.name, email: f.email, phone: f.phone, website: f.website, desc_extra: [
        "tag: " + source, "source: " + source, "buyer_type: " + f.buyer_type, "interests: " + interests, "pref_lang: " + f.pref_lang,
        "consent_email: yes (checkbox, unticked by default) @ " + ts, "consent_email_text[" + lang + "]: " + t("su_consent_email"),
        "consent_whatsapp: " + (waOk ? "yes @ " + ts + " | text: " + t("su_consent_wa") : "no"), "double_opt_in: pending", "signup_form: v1"].concat(form.dataset.load ? ["load: " + form.dataset.load, "manifest_gate: full manifest requested (no login exists yet; unlock manually)"] : []) };
      saveLocal("lpos.signup", rec);
      if (so) so.innerHTML = `<div class="notice ok" role="status">${esc(done)}</div>`;
      if (source === "manifest-gate") form.hidden = true;
      try { localStorage.setItem("lpos.signup_pop", String(Date.now())); } catch (e) {}
      const pop = document.getElementById("signup-pop"); if (pop) pop.hidden = true;
      form.reset();
    });
  }

  window.lposBindSignup = (f) => bindSignupForm(f);
  /* Gentle slide-in: never in the first view, never blocking, dismissible, remembered 14 days. Triggers: 25s, 45% scroll, or exit intent (desktop). */
  function initSignupPop() {
    const pop = document.getElementById("signup-pop"), target = document.getElementById("signup");
    if (!pop || !target || pop.dataset.bound) return;
    pop.dataset.bound = "1";
    const KEY = "lpos.signup_pop", DAYS14 = 14 * 864e5;
    try { if (Date.now() - Number(localStorage.getItem(KEY) || 0) < DAYS14) return; } catch (e) {}
    let shown = false;
    const hide = () => { pop.hidden = true; try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} };
    const show = () => { const r = target.getBoundingClientRect(); if (shown || (r.top < innerHeight && r.bottom > 0)) return; /* not while the form itself is on screen */ shown = true; pop.hidden = false; };
    pop.querySelector("[data-pop-close]").addEventListener("click", hide);
    pop.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
    pop.querySelector("[data-pop-go]").addEventListener("click", () => { hide(); target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); setTimeout(() => target.querySelector("input[name=name]").focus({ preventScroll: true }), 400); });
    setTimeout(show, 25000);
    addEventListener("scroll", () => { if (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) > 0.45) show(); }, { passive: true });
    document.addEventListener("mouseout", (e) => { if (e.clientY <= 0 && !e.relatedTarget) show(); });
  }

  function bindLead() {
    const form = document.getElementById("f-lead");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const g = submitGuard(form);
      if (g && g !== "bot") { document.getElementById("lead-out").innerHTML = `<div class="notice" role="alert">${esc(t(g === "ts" ? "ts_err" : "su_err_rate"))}</div>`; return; }
      const f = Object.fromEntries(new FormData(form).entries());
      if (g === "bot") f.website = "bot";
      saveLocal("lpos.leads", { ts: new Date().toISOString(), lang, ...f });
      const subject = `LEAD | ${f.name} | ${f.city}`;
      const body = ["LEAD", `Nombre: ${f.name}`, `WhatsApp: ${f.phone}`, `Ciudad: ${f.city}`, `Compra: ${f.buy}`, `Idioma: ${lang}`, `Fuente: sitio web ${new Date().toISOString().slice(0, 10)}`].join("\n");
      const wa = waLink((lang === "es" ? "Hola, quiero entrar a la lista de compradores.\n" : "Hi, I want to join the buyer list.\n") + body);
      const mail = mailLink(subject, body, DATA.contact.leads_email);
      const out = document.getElementById("lead-out");
      out.innerHTML = `<div class="notice ok"><p style="margin:0 0 .6rem">${esc(t("lead_done"))}</p><div style="display:grid;gap:.5rem"><a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${esc(t("f_send_wa"))}</a><a class="btn btn-line" href="${mail}">${esc(t("f_send_mail"))}</a></div></div>`;
      out.scrollIntoView({ block: "nearest" });
      if (!openWA(wa)) out.querySelector("p").textContent = t("wa_blocked");
    });
  }

  /* ---------- boot ---------- */
  function render() {
    document.querySelectorAll("form").forEach((f) => { addHoney(f); addTurnstile(f); });
    applyStatic();
    if (document.getElementById("loads-grid")) renderHome();
    if (document.getElementById("detail")) renderDetail();
    if (document.getElementById("quote-page")) renderQuote(document.getElementById("quote-page"), null);
    renderFaqPage();
    fillContact();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".lang button"); if (b) setLang(b.dataset.lang);
    if (e.target.closest("[data-close]")) document.getElementById("dlg").close();
  });
  Promise.all([fetch("data/loads.json").then((r) => r.json()), fetch("data/lanes.json").then((r) => r.json()).catch(() => ({ lanes: [] }))])
    .then(([d, ln]) => { d.loads = d.loads.filter((l) => l.status !== "hidden"); d.loads.forEach((l) => { l.price_pickup = l.listing === "sample" ? null : flatOf(d); const st = l.stats; if (st && st.pieces && st.retail) { st.pct_retail = l.price_pickup ? Math.round(1e4 * l.price_pickup / st.retail) / 100 : null; st.price_per_piece = l.price_pickup ? Math.round(100 * l.price_pickup / st.pieces) / 100 : null; } }); /* price comes from d.pricing only; samples never show a per-truck price */ /* hidden = pulled from the public list, data kept */ DATA = d; DATA.lanes = ln.lanes; render(); bindWaitlist(); bindLead(); bindSignup(); })
    .catch(() => { const g = document.getElementById("loads-grid") || document.getElementById("detail"); if (g) g.innerHTML = `<div class="empty">${lang === "es" ? "No se pudieron cargar las cargas. Escríbanos por WhatsApp." : "Could not load the listings. Message us on WhatsApp."}</div>`; });
})();
