export interface ThemeFile {
  path: string;
  category: 'layout' | 'config' | 'templates' | 'sections' | 'snippets' | 'assets' | 'locales';
  description: string;
  content: string;
}

const THEME_LIQUID = `<!doctype html>
<html class="no-js" lang="{{ request.locale.iso_code }}">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <link rel="canonical" href="{{ canonical_url }}">

    <title>
      {{ page_title }}
      {%- if current_tags %} &ndash; {{ current_tags | join: ', ' }}{% endif -%}
      {%- if current_page != 1 %} &ndash; Page {{ current_page }}{% endif -%}
      {%- unless page_title contains shop.name %} &ndash; {{ shop.name }}{% endunless -%}
    </title>

    {%- if page_description -%}
      <meta name="description" content="{{ page_description | escape }}">
    {%- endif -%}

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link
      href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400..600&family=DM+Sans:opsz,wght@9..40,300..600&display=swap"
      rel="stylesheet"
    >

    {{ content_for_header }}

    <style>
      :root {
        --color-bg: {{ settings.color_background }};
        --color-ink: {{ settings.color_ink }};
        --color-muted: {{ settings.color_muted }};
        --color-surface: {{ settings.color_surface }};
        --color-border: {{ settings.color_border }};
        --free-shipping-cents: {{ settings.free_shipping_threshold | times: 100 }};
      }
    </style>

    {{ 'theme.css' | asset_url | stylesheet_tag }}
    <script src="{{ 'theme.js' | asset_url }}" defer="defer"></script>
  </head>

  <body
    class="editorial-body template-{{ template.name | handle }}"
    data-money-format="{{ shop.money_format | escape }}"
    data-free-shipping-cents="{{ settings.free_shipping_threshold | times: 100 }}"
    data-free-shipping-unlocked="{{ 'cart.free_shipping_unlocked' | t | escape }}"
    data-empty-cart-label="{{ 'cart.empty' | t | escape }}"
    data-remove-label="{{ 'cart.remove' | t | escape }}"
  >
    <a class="skip-link" href="#MainContent">{{ 'accessibility.skip_to_content' | t }}</a>

    {% sections 'header-group' %}

    <main id="MainContent" class="editorial-main" role="main" tabindex="-1">
      {{ content_for_layout }}
    </main>

    {% sections 'footer-group' %}

    {% render 'cart-drawer' %}
  </body>
</html>
`;

const SETTINGS_SCHEMA_JSON = JSON.stringify(
  [
    {
      name: 'theme_info',
      theme_name: 'B-DIBODY Editorial (ZARA Style)',
      theme_version: '1.0.0',
      theme_author: 'B-DIBODY Atelier',
      theme_documentation_url: 'https://help.shopify.com/en/manual/online-store/themes',
      theme_support_url: 'https://help.shopify.com/',
    },
    {
      name: 'Brand & Identity',
      settings: [
        {
          type: 'text',
          id: 'brand_wordmark',
          label: 'Wordmark text',
          default: 'B-DIBODY',
          info: 'Displayed in the Bodoni Moda Didone serif header.',
        },
        {
          type: 'image_picker',
          id: 'brand_logo',
          label: 'Optional logo image (replaces wordmark text)',
        },
      ],
    },
    {
      name: 'Colors',
      settings: [
        { type: 'color', id: 'color_background', label: 'Canvas Background', default: '#FFFFFF' },
        { type: 'color', id: 'color_ink', label: 'Primary Ink', default: '#0A0A0A' },
        { type: 'color', id: 'color_muted', label: 'Muted Metadata', default: '#666666' },
        { type: 'color', id: 'color_surface', label: 'Studio Card Surface', default: '#F5F4F2' },
        { type: 'color', id: 'color_border', label: 'Hairline Border', default: '#E5E5E5' },
      ],
    },
    {
      name: 'Cart & Shipping',
      settings: [
        {
          type: 'number',
          id: 'free_shipping_threshold',
          label: 'Free shipping threshold (store currency)',
          default: 500,
        },
      ],
    },
  ],
  null,
  2,
);

const SETTINGS_DATA_JSON = JSON.stringify(
  {
    current: {
      brand_wordmark: 'B-DIBODY',
      color_background: '#FFFFFF',
      color_ink: '#0A0A0A',
      color_muted: '#666666',
      color_surface: '#F5F4F2',
      color_border: '#E5E5E5',
      free_shipping_threshold: 500,
      sections: {},
    },
  },
  null,
  2,
);

const HEADER_GROUP_JSON = JSON.stringify(
  {
    name: 'Header',
    type: 'header',
    sections: {
      header: {
        type: 'header',
        settings: {},
      },
    },
    order: ['header'],
  },
  null,
  2,
);

const FOOTER_GROUP_JSON = JSON.stringify(
  {
    name: 'Footer',
    type: 'footer',
    sections: {
      footer: {
        type: 'footer',
        settings: {},
      },
    },
    order: ['footer'],
  },
  null,
  2,
);

const TEMPLATE_INDEX_JSON = JSON.stringify(
  {
    sections: {
      hero: {
        type: 'hero-editorial',
        blocks: {
          slide_1: {
            type: 'slide',
            settings: {
              kicker: 'Nova Coleção · Campanha Editorial',
              heading: 'Silhuetas Arquitetônicas',
              subtitle: 'Modelagem escultural, tecidos fluidos e minimalismo atemporal.',
              cta_label: 'Explorar Coleção',
              cta_link: '/collections/all',
            },
          },
          slide_2: {
            type: 'slide',
            settings: {
              kicker: 'Studio · Resort & Noite',
              heading: 'Essenciais de Verão',
              subtitle: 'Conjuntos, macacões e vestidos desenhados para movimento leve.',
              cta_label: 'Ver Destaques',
              cta_link: '/collections/all',
            },
          },
          slide_3: {
            type: 'slide',
            settings: {
              kicker: 'Edição Limitada',
              heading: 'Ateliê Contemporâneo',
              subtitle: 'Cortes precisos e acabamento impecável em cada detalhe.',
              cta_label: 'Ver Tudo',
              cta_link: '/collections/all',
            },
          },
        },
        block_order: ['slide_1', 'slide_2', 'slide_3'],
        settings: {},
      },
      catalog: {
        type: 'featured-catalog',
        settings: {
          title: 'New Collection',
          subtitle: 'Curadoria de peças essenciais da nossa coleção atual.',
          products_to_show: 12,
          default_columns: '3',
        },
      },
      story: {
        type: 'editorial-story',
        settings: {
          kicker: 'Atelier · Craftsmanship',
          heading: 'Clareza material e proporção arquitetônica.',
          body: 'Cada peça é desenvolvida com linhas limpas, tecidos luminosos e caimento estudado para transitar naturalmente do dia à noite.',
          stat_1_value: '100%',
          stat_1_label: 'Modelagem autoral',
          stat_2_value: '30 dias',
          stat_2_label: 'Troca facilitada',
          stat_3_value: 'Expresso',
          stat_3_label: 'Envio para todo o Brasil',
          cta_label: 'Explorar Todas as Peças',
          cta_link: '/collections/all',
        },
      },
    },
    order: ['hero', 'catalog', 'story'],
  },
  null,
  2,
);

const TEMPLATE_COLLECTION_JSON = JSON.stringify(
  {
    sections: {
      main: {
        type: 'main-collection',
        settings: {
          products_per_page: 24,
          default_columns: '3',
        },
      },
    },
    order: ['main'],
  },
  null,
  2,
);

const TEMPLATE_LIST_COLLECTIONS_JSON = JSON.stringify(
  {
    sections: {
      main: {
        type: 'main-list-collections',
        settings: {},
      },
    },
    order: ['main'],
  },
  null,
  2,
);

const TEMPLATE_PRODUCT_JSON = JSON.stringify(
  {
    sections: {
      main: {
        type: 'main-product',
        settings: {
          shipping_note: 'Envio rápido com rastreio. Trocas e devoluções facilitadas em até 30 dias.',
          care_note: 'Lavar à mão em água fria com sabão neutro ou limpeza profissional. Secar à sombra.',
        },
      },
    },
    order: ['main'],
  },
  null,
  2,
);

const TEMPLATE_CART_JSON = JSON.stringify(
  {
    sections: {
      main: {
        type: 'main-cart',
        settings: {},
      },
    },
    order: ['main'],
  },
  null,
  2,
);

const TEMPLATE_SEARCH_JSON = JSON.stringify(
  {
    sections: {
      main: {
        type: 'main-search',
        settings: {},
      },
    },
    order: ['main'],
  },
  null,
  2,
);

const TEMPLATE_PAGE_JSON = JSON.stringify(
  {
    sections: {
      main: {
        type: 'main-page',
        settings: {},
      },
    },
    order: ['main'],
  },
  null,
  2,
);

const TEMPLATE_404_JSON = JSON.stringify(
  {
    sections: {
      main: {
        type: 'main-404',
        settings: {},
      },
    },
    order: ['main'],
  },
  null,
  2,
);

const LOCALE_EN_JSON = JSON.stringify(
  {
    accessibility: {
      skip_to_content: 'Skip to content',
      menu: 'Open menu',
      close: 'Close',
      search: 'Search',
      prev_slide: 'Previous slide',
      next_slide: 'Next slide',
    },
    header: {
      search: 'Search',
      bag: 'Shopping Bag',
      all_products: 'New Collection',
      collections: 'Collections',
    },
    catalog: {
      items_count: 'items',
      sort_by: 'Sort',
      view: 'View',
      quick_add: 'Quick add',
      select_size: 'Select size',
      sold_out: 'Sold out',
    },
    product: {
      add_to_bag: 'Add to Bag',
      sold_out: 'Sold Out',
      select_variant_error: 'Please select an available option.',
      composition_care: 'Composition & Care',
      shipping_returns: 'Shipping & Returns',
    },
    cart: {
      title: 'Shopping Bag',
      empty: 'Your shopping bag is empty',
      continue_shopping: 'Continue Shopping',
      subtotal: 'Subtotal',
      checkout: 'Proceed to Checkout',
      remove: 'Remove',
      update: 'Update',
      free_shipping_unlocked: 'Your order qualifies for complimentary standard shipping.',
    },
    search: {
      placeholder: 'What are you looking for?',
      no_results: 'No pieces found matching your search.',
    },
    footer: {
      newsletter_heading: 'Join our newsletter',
      newsletter_sub: 'Receive private previews of new drops and editorial lookbooks.',
      email_placeholder: 'Enter your email address',
      subscribe: 'Subscribe',
      subscribed: 'Thank you for subscribing.',
    },
  },
  null,
  2,
);

const LOCALE_PT_BR_JSON = JSON.stringify(
  {
    accessibility: {
      skip_to_content: 'Pular para o conteúdo',
      menu: 'Abrir menu',
      close: 'Fechar',
      search: 'Buscar',
      prev_slide: 'Slide anterior',
      next_slide: 'Próximo slide',
    },
    header: {
      search: 'Buscar',
      bag: 'Sacola',
      all_products: 'Nova Coleção',
      collections: 'Coleções',
    },
    catalog: {
      items_count: 'peças',
      sort_by: 'Ordenar',
      view: 'Visualizar',
      quick_add: 'Compra rápida',
      select_size: 'Selecione o tamanho',
      sold_out: 'Esgotado',
    },
    product: {
      add_to_bag: 'Adicionar à Sacola',
      sold_out: 'Esgotado',
      select_variant_error: 'Selecione uma opção disponível.',
      composition_care: 'Composição e Cuidados',
      shipping_returns: 'Envio e Trocas',
    },
    cart: {
      title: 'Sacola',
      empty: 'Sua sacola está vazia',
      continue_shopping: 'Continuar Comprando',
      subtotal: 'Subtotal',
      checkout: 'Finalizar Compra',
      remove: 'Remover',
      update: 'Atualizar',
      free_shipping_unlocked: 'Seu pedido ganhou frete padrão grátis.',
    },
    search: {
      placeholder: 'O que você está procurando?',
      no_results: 'Nenhuma peça encontrada para sua busca.',
    },
    footer: {
      newsletter_heading: 'Assine nossa newsletter',
      newsletter_sub: 'Receba prévias exclusivas de novos lançamentos e editoriais.',
      email_placeholder: 'Digite seu e-mail',
      subscribe: 'Inscrever',
      subscribed: 'Inscrição confirmada.',
    },
  },
  null,
  2,
);

const SECTION_HEADER_LIQUID = `<header class="z-header" role="banner">
  <div class="z-container z-header__inner">
    <div class="z-header__brand">
      <button
        type="button"
        class="z-icon-btn"
        aria-label="{{ 'accessibility.menu' | t }}"
        data-open-drawer="menu-drawer"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <a href="{{ routes.root_url }}" class="z-wordmark" aria-label="{{ shop.name | escape }}">
        {%- if settings.brand_logo != blank -%}
          {{ settings.brand_logo | image_url: width: 240 | image_tag: alt: shop.name, class: 'z-logo-img' }}
        {%- else -%}
          {{ settings.brand_wordmark | default: shop.name | escape }}
        {%- endif -%}
      </a>
    </div>

    <nav class="z-header__nav" aria-label="Primary navigation">
      {%- assign main_menu = section.settings.menu -%}
      {%- if main_menu != blank and main_menu.links.size > 0 -%}
        {%- for link in main_menu.links limit: 4 -%}
          <a href="{{ link.url }}" class="z-nav-link{% if link.active %} is-active{% endif %}">
            {{ link.title | escape }}
          </a>
        {%- endfor -%}
      {%- else -%}
        <a href="{{ routes.all_products_collection_url }}" class="z-nav-link">{{ 'header.all_products' | t }}</a>
        {%- for col in collections limit: 3 -%}
          {%- unless col.handle == 'frontpage' -%}
            <a href="{{ col.url }}" class="z-nav-link">{{ col.title | escape }}</a>
          {%- endunless -%}
        {%- endfor -%}
      {%- endif -%}

      <button type="button" class="z-nav-link z-nav-search" data-open-drawer="search-overlay">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <span>{{ 'header.search' | t }}</span>
      </button>
    </nav>

    <div class="z-header__actions">
      <button
        type="button"
        class="z-icon-btn z-mobile-only"
        aria-label="{{ 'accessibility.search' | t }}"
        data-open-drawer="search-overlay"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </button>

      <button
        type="button"
        class="z-bag-btn"
        data-open-drawer="cart-drawer"
      >
        {{ 'header.bag' | t }} (<span data-cart-count>{{ cart.item_count }}</span>)
      </button>
    </div>
  </div>
</header>

<div id="menu-drawer" class="z-overlay" role="dialog" aria-modal="true" aria-label="Menu" hidden>
  <div class="z-drawer z-drawer--left">
    <div class="z-drawer__head">
      <span class="z-wordmark z-wordmark--sm">{{ settings.brand_wordmark | default: shop.name | escape }}</span>
      <button type="button" class="z-icon-btn" aria-label="{{ 'accessibility.close' | t }}" data-close-drawer>&times;</button>
    </div>
    <nav class="z-drawer__body">
      <ul class="z-menu-list">
        <li><a href="{{ routes.all_products_collection_url }}" class="z-menu-item z-menu-item--strong">{{ 'header.all_products' | t }}</a></li>
        {%- if section.settings.menu != blank -%}
          {%- for link in section.settings.menu.links -%}
            <li><a href="{{ link.url }}" class="z-menu-item">{{ link.title | escape }}</a></li>
          {%- endfor -%}
        {%- endif -%}
        {%- for col in collections limit: 10 -%}
          {%- unless col.handle == 'frontpage' -%}
            <li><a href="{{ col.url }}" class="z-menu-item">{{ col.title | escape }}</a></li>
          {%- endunless -%}
        {%- endfor -%}
      </ul>
    </nav>
  </div>
</div>

<div id="search-overlay" class="z-search-overlay" role="dialog" aria-modal="true" aria-label="{{ 'header.search' | t }}" hidden>
  <div class="z-container">
    <div class="z-search-overlay__head">
      <span class="z-wordmark z-wordmark--sm">{{ settings.brand_wordmark | default: shop.name | escape }}</span>
      <button type="button" class="z-icon-btn z-icon-btn--bordered" aria-label="{{ 'accessibility.close' | t }}" data-close-drawer>&times;</button>
    </div>
    <form action="{{ routes.search_url }}" method="get" role="search" class="z-search-form">
      <input type="hidden" name="type" value="product">
      <label for="HeaderSearchInput" class="z-label">{{ 'header.search' | t }}</label>
      <div class="z-search-input-wrap">
        <input
          id="HeaderSearchInput"
          type="search"
          name="q"
          class="z-search-input"
          placeholder="{{ 'search.placeholder' | t }}"
          autocomplete="off"
        >
        <button type="submit" class="z-btn z-btn--solid">{{ 'header.search' | t }}</button>
      </div>
    </form>
  </div>
</div>

{% schema %}
{
  "name": "Header",
  "settings": [
    {
      "type": "link_list",
      "id": "menu",
      "label": "Main navigation menu",
      "default": "main-menu"
    }
  ]
}
{% endschema %}
`;

const SECTION_HERO_LIQUID = `<section class="z-hero" aria-label="Editorial campaign" data-hero-carousel>
  {%- assign slide_count = section.blocks.size -%}
  {%- if slide_count > 0 -%}
    {%- for block in section.blocks -%}
      <div
        class="z-hero__slide{% if forloop.first %} is-active{% endif %}"
        data-hero-slide="{{ forloop.index0 }}"
        {{ block.shopify_attributes }}
      >
        {%- if block.settings.hero_image != blank -%}
          {{
            block.settings.hero_image
            | image_url: width: 2200
            | image_tag:
              loading: 'eager',
              class: 'z-hero__img',
              alt: block.settings.heading
          }}
        {%- else -%}
          <div class="z-hero__placeholder" aria-hidden="true"></div>
        {%- endif -%}

        <div class="z-hero__scrim" aria-hidden="true"></div>

        <div class="z-container z-hero__content">
          <div class="z-hero__copy">
            {%- if block.settings.kicker != blank -%}
              <p class="z-hero__kicker">{{ block.settings.kicker | escape }}</p>
            {%- endif -%}
            <h1 class="z-hero__title">{{ block.settings.heading | escape }}</h1>
            {%- if block.settings.subtitle != blank -%}
              <p class="z-hero__subtitle">{{ block.settings.subtitle | escape }}</p>
            {%- endif -%}
            {%- if block.settings.cta_label != blank -%}
              <a href="{{ block.settings.cta_link | default: routes.all_products_collection_url }}" class="z-btn z-btn--white">
                {{ block.settings.cta_label | escape }}
              </a>
            {%- endif -%}
          </div>

          {%- if slide_count > 1 -%}
            <div class="z-hero__controls">
              <span class="z-hero__index" data-hero-index>0{{ forloop.index }} / 0{{ slide_count }}</span>
              <div class="z-hero__arrows">
                <button type="button" class="z-hero__arrow" aria-label="{{ 'accessibility.prev_slide' | t }}" data-hero-prev>&lsaquo;</button>
                <button type="button" class="z-hero__arrow" aria-label="{{ 'accessibility.next_slide' | t }}" data-hero-next>&rsaquo;</button>
              </div>
            </div>
          {%- endif -%}
        </div>
      </div>
    {%- endfor -%}
  {%- endif -%}
</section>

{% schema %}
{
  "name": "Editorial Hero Carousel",
  "max_blocks": 5,
  "blocks": [
    {
      "type": "slide",
      "name": "Campaign Slide",
      "settings": [
        { "type": "image_picker", "id": "hero_image", "label": "Campaign image (16:9 recommended)" },
        { "type": "text", "id": "kicker", "label": "Kicker", "default": "New Season · Editorial Campaign" },
        { "type": "text", "id": "heading", "label": "Headline", "default": "Architectural Silhouettes" },
        { "type": "textarea", "id": "subtitle", "label": "Subtitle", "default": "Sculpted tailoring, fluid silhouettes, and timeless minimalism." },
        { "type": "text", "id": "cta_label", "label": "Button label", "default": "Explore Collection" },
        { "type": "url", "id": "cta_link", "label": "Button link" }
      ]
    }
  ],
  "presets": [
    {
      "name": "Editorial Hero Carousel",
      "blocks": [
        { "type": "slide" }
      ]
    }
  ]
}
{% endschema %}
`;

const SECTION_FEATURED_CATALOG_LIQUID = `{%- assign target_collection = section.settings.collection -%}
{%- if target_collection == blank -%}
  {%- assign target_collection = collections.all -%}
{%- endif -%}

<section class="z-section z-container" data-catalog-section>
  <div class="z-section-head">
    <div>
      <h2 class="z-heading">{{ section.settings.title | escape }}</h2>
      {%- if section.settings.subtitle != blank -%}
        <p class="z-subcopy">{{ section.settings.subtitle | escape }}</p>
      {%- endif -%}
    </div>

    <div class="z-toolbar-right">
      <span class="z-count">{{ target_collection.products_count }} {{ 'catalog.items_count' | t }}</span>
      <div class="z-density" role="group" aria-label="{{ 'catalog.view' | t }}">
        <span class="z-density__label">{{ 'catalog.view' | t }}</span>
        <button type="button" class="z-density__btn{% if section.settings.default_columns == '2' %} is-active{% endif %}" data-grid-cols="2">2</button>
        <button type="button" class="z-density__btn{% if section.settings.default_columns == '3' %} is-active{% endif %}" data-grid-cols="3">3</button>
        <button type="button" class="z-density__btn{% if section.settings.default_columns == '4' %} is-active{% endif %}" data-grid-cols="4">4</button>
      </div>
    </div>
  </div>

  <div class="z-grid z-grid--cols-{{ section.settings.default_columns }}" data-product-grid>
    {%- for product in target_collection.products limit: section.settings.products_to_show -%}
      {% render 'product-card', product: product %}
    {%- endfor -%}
  </div>
</section>

{% schema %}
{
  "name": "Featured Catalog",
  "settings": [
    { "type": "text", "id": "title", "label": "Title", "default": "New Collection" },
    { "type": "text", "id": "subtitle", "label": "Subtitle", "default": "Curated editorial essentials from our latest release." },
    { "type": "collection", "id": "collection", "label": "Collection (leave empty for All Products)" },
    { "type": "range", "id": "products_to_show", "label": "Products to show", "min": 4, "max": 36, "step": 4, "default": 12 },
    {
      "type": "select",
      "id": "default_columns",
      "label": "Default desktop columns",
      "options": [
        { "value": "2", "label": "2 columns" },
        { "value": "3", "label": "3 columns" },
        { "value": "4", "label": "4 columns" }
      ],
      "default": "3"
    }
  ],
  "presets": [
    { "name": "Featured Catalog" }
  ]
}
{% endschema %}
`;

const SECTION_EDITORIAL_STORY_LIQUID = `<section class="z-story">
  <div class="z-container z-story__grid">
    <div class="z-story__media">
      {%- if section.settings.image != blank -%}
        {{ section.settings.image | image_url: width: 1400 | image_tag: loading: 'lazy', class: 'z-story__img', alt: section.settings.heading }}
      {%- else -%}
        <div class="z-story__placeholder" aria-hidden="true"></div>
      {%- endif -%}
    </div>

    <div class="z-story__content">
      <div>
        <p class="z-kicker">{{ section.settings.kicker | escape }}</p>
        <h2 class="z-heading">{{ section.settings.heading | escape }}</h2>
        <p class="z-body-copy">{{ section.settings.body | escape }}</p>
      </div>

      <div class="z-story__footer">
        <div class="z-stats">
          <div>
            <p class="z-stat-val">{{ section.settings.stat_1_value | escape }}</p>
            <p class="z-stat-lbl">{{ section.settings.stat_1_label | escape }}</p>
          </div>
          <div>
            <p class="z-stat-val">{{ section.settings.stat_2_value | escape }}</p>
            <p class="z-stat-lbl">{{ section.settings.stat_2_label | escape }}</p>
          </div>
          <div>
            <p class="z-stat-val">{{ section.settings.stat_3_value | escape }}</p>
            <p class="z-stat-lbl">{{ section.settings.stat_3_label | escape }}</p>
          </div>
        </div>

        {%- if section.settings.cta_label != blank -%}
          <a href="{{ section.settings.cta_link | default: routes.all_products_collection_url }}" class="z-btn z-btn--solid">
            {{ section.settings.cta_label | escape }}
          </a>
        {%- endif -%}
      </div>
    </div>
  </div>
</section>

{% schema %}
{
  "name": "Editorial Story",
  "settings": [
    { "type": "image_picker", "id": "image", "label": "Editorial image" },
    { "type": "text", "id": "kicker", "label": "Kicker", "default": "Atelier · Craftsmanship" },
    { "type": "text", "id": "heading", "label": "Headline", "default": "Material clarity and sculpted proportion." },
    { "type": "textarea", "id": "body", "label": "Body text", "default": "Refined construction and natural draping crafted for modern silhouettes." },
    { "type": "text", "id": "stat_1_value", "label": "Metric 1 value", "default": "100%" },
    { "type": "text", "id": "stat_1_label", "label": "Metric 1 label", "default": "Studio tailored" },
    { "type": "text", "id": "stat_2_value", "label": "Metric 2 value", "default": "30 days" },
    { "type": "text", "id": "stat_2_label", "label": "Metric 2 label", "default": "Easy returns" },
    { "type": "text", "id": "stat_3_value", "label": "Metric 3 value", "default": "Express" },
    { "type": "text", "id": "stat_3_label", "label": "Metric 3 label", "default": "Fast delivery" },
    { "type": "text", "id": "cta_label", "label": "Button label", "default": "Shop All Pieces" },
    { "type": "url", "id": "cta_link", "label": "Button link" }
  ],
  "presets": [
    { "name": "Editorial Story" }
  ]
}
{% endschema %}
`;

const SECTION_MAIN_COLLECTION_LIQUID = `{% paginate collection.products by section.settings.products_per_page %}
  <section class="z-section z-container" data-catalog-section>
    <div class="z-section-head">
      <div>
        <h1 class="z-heading">{{ collection.title | escape }}</h1>
        {%- if collection.description != blank -%}
          <p class="z-subcopy">{{ collection.description | strip_html | truncate: 180 }}</p>
        {%- endif -%}
      </div>

      <div class="z-toolbar-right">
        <span class="z-count">{{ collection.products_count }} {{ 'catalog.items_count' | t }}</span>

        <label class="z-sort-wrap">
          <span>{{ 'catalog.sort_by' | t }}</span>
          <select class="z-select" data-collection-sort>
            {%- for option in collection.sort_options -%}
              <option value="{{ option.value | escape }}"{% if option.value == collection.sort_by %} selected{% endif %}>
                {{ option.name | escape }}
              </option>
            {%- endfor -%}
          </select>
        </label>

        <div class="z-density" role="group" aria-label="{{ 'catalog.view' | t }}">
          <span class="z-density__label">{{ 'catalog.view' | t }}</span>
          <button type="button" class="z-density__btn{% if section.settings.default_columns == '2' %} is-active{% endif %}" data-grid-cols="2">2</button>
          <button type="button" class="z-density__btn{% if section.settings.default_columns == '3' %} is-active{% endif %}" data-grid-cols="3">3</button>
          <button type="button" class="z-density__btn{% if section.settings.default_columns == '4' %} is-active{% endif %}" data-grid-cols="4">4</button>
        </div>
      </div>
    </div>

    <div class="z-grid z-grid--cols-{{ section.settings.default_columns }}" data-product-grid>
      {%- for product in collection.products -%}
        {% render 'product-card', product: product %}
      {%- endfor -%}
    </div>

    {%- if paginate.pages > 1 -%}
      <nav class="z-pagination" aria-label="Pagination">
        {{ paginate | default_pagination }}
      </nav>
    {%- endif -%}
  </section>
{% endpaginate %}

{% schema %}
{
  "name": "Main Collection",
  "settings": [
    { "type": "range", "id": "products_per_page", "label": "Products per page", "min": 12, "max": 48, "step": 6, "default": 24 },
    {
      "type": "select",
      "id": "default_columns",
      "label": "Default desktop columns",
      "options": [
        { "value": "2", "label": "2 columns" },
        { "value": "3", "label": "3 columns" },
        { "value": "4", "label": "4 columns" }
      ],
      "default": "3"
    }
  ]
}
{% endschema %}
`;

const SECTION_LIST_COLLECTIONS_LIQUID = `<section class="z-section z-container">
  <div class="z-section-head">
    <h1 class="z-heading">{{ 'header.collections' | t }}</h1>
  </div>

  <div class="z-grid z-grid--cols-3">
    {%- for col in collections -%}
      {%- unless col.handle == 'frontpage' -%}
        <article class="z-card">
          <div class="z-card__media">
            <a href="{{ col.url }}" class="z-card__link">
              {%- assign col_img = col.image | default: col.products.first.featured_image -%}
              {%- if col_img != blank -%}
                {{ col_img | image_url: width: 900 | image_tag: loading: 'lazy', class: 'z-card__img', alt: col.title }}
              {%- else -%}
                <div class="z-card__fallback">{{ col.title | escape }}</div>
              {%- endif -%}
            </a>
          </div>
          <div class="z-card__meta">
            <div class="z-card__row">
              <h2 class="z-card__title"><a href="{{ col.url }}">{{ col.title | escape }}</a></h2>
              <span class="z-count">{{ col.products_count }} {{ 'catalog.items_count' | t }}</span>
            </div>
          </div>
        </article>
      {%- endunless -%}
    {%- endfor -%}
  </div>
</section>

{% schema %}
{
  "name": "Collections List",
  "settings": []
}
{% endschema %}
`;

const SECTION_MAIN_PRODUCT_LIQUID = `<section class="z-section z-container" data-pdp-root>
  <div class="z-pdp">
    <div class="z-pdp__gallery">
      {%- for media in product.media -%}
        {%- assign media_alt = media.alt | default: product.title -%}
        <div class="z-pdp__frame">
          {{ media | image_url: width: 1400 | image_tag: loading: 'lazy', alt: media_alt, class: 'z-pdp__img' }}
        </div>
      {%- else -%}
        <div class="z-pdp__frame z-card__fallback">{{ product.title | escape }}</div>
      {%- endfor -%}
    </div>

    <div class="z-pdp__buy">
      <div class="z-pdp__sticky">
        <p class="z-meta">
          {%- if product.type != blank -%}{{ product.type | escape }} &middot; {% endif -%}
          REF. {{ product.id | append: '' | slice: -7, 7 }}
        </p>

        <h1 class="z-heading z-pdp__title">{{ product.title | escape }}</h1>
        <p class="z-pdp__price" data-pdp-price>{{ product.selected_or_first_available_variant.price | money }}</p>

        {%- if product.description != blank -%}
          <div class="z-pdp__desc">{{ product.description }}</div>
        {%- endif -%}

        {% form 'product', product, class: 'z-pdp-form', data-ajax-product-form: 'true' %}
          <input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}" data-variant-id-input>

          {%- unless product.has_only_default_variant -%}
            <div class="z-pdp__variants">
              <span class="z-label">{{ 'catalog.select_size' | t }}</span>
              <div class="z-size-grid">
                {%- for variant in product.variants -%}
                  <button
                    type="button"
                    class="z-size-btn{% if variant.id == product.selected_or_first_available_variant.id %} is-selected{% endif %}"
                    data-pick-variant="{{ variant.id }}"
                    data-variant-price="{{ variant.price | money | escape }}"
                    {% unless variant.available %}disabled{% endunless %}
                  >
                    {{ variant.title | escape }}
                  </button>
                {%- endfor -%}
              </div>
            </div>
          {%- endunless -%}

          <p class="z-error" data-pdp-error hidden></p>

          <button
            type="submit"
            class="z-btn z-btn--solid z-btn--full"
            {% unless product.selected_or_first_available_variant.available %}disabled{% endunless %}
          >
            {%- if product.selected_or_first_available_variant.available -%}
              {{ 'product.add_to_bag' | t }}
            {%- else -%}
              {{ 'product.sold_out' | t }}
            {%- endif -%}
          </button>
        {% endform %}

        <div class="z-accordions">
          <details class="z-accordion">
            <summary>{{ 'product.composition_care' | t }}</summary>
            <p>{{ section.settings.care_note | escape }}</p>
          </details>
          <details class="z-accordion">
            <summary>{{ 'product.shipping_returns' | t }}</summary>
            <p>{{ section.settings.shipping_note | escape }}</p>
          </details>
        </div>
      </div>
    </div>
  </div>
</section>

{% schema %}
{
  "name": "Main Product",
  "settings": [
    { "type": "textarea", "id": "care_note", "label": "Composition & care note", "default": "Gentle cold hand wash or professional dry clean." },
    { "type": "textarea", "id": "shipping_note", "label": "Shipping & returns note", "default": "Complimentary exchanges within 30 days." }
  ]
}
{% endschema %}
`;

const SECTION_MAIN_CART_LIQUID = `<section class="z-section z-container">
  <div class="z-section-head">
    <h1 class="z-heading">{{ 'cart.title' | t }}</h1>
    <span class="z-count">{{ cart.item_count }} {{ 'catalog.items_count' | t }}</span>
  </div>

  {%- if cart.item_count == 0 -%}
    <div class="z-empty">
      <p>{{ 'cart.empty' | t }}</p>
      <a href="{{ routes.all_products_collection_url }}" class="z-btn z-btn--solid">{{ 'cart.continue_shopping' | t }}</a>
    </div>
  {%- else -%}
    <form action="{{ routes.cart_url }}" method="post" class="z-cart-page">
      <ul class="z-cart-list">
        {%- for item in cart.items -%}
          <li class="z-cart-row">
            <a href="{{ item.url }}" class="z-cart-row__thumb">
              {%- if item.image -%}
                {{ item.image | image_url: width: 220 | image_tag: alt: item.product.title }}
              {%- endif -%}
            </a>
            <div class="z-cart-row__info">
              <a href="{{ item.url }}" class="z-cart-row__title">{{ item.product.title | escape }}</a>
              {%- unless item.product.has_only_default_variant -%}
                <p class="z-meta">{{ item.variant.title | escape }}</p>
              {%- endunless -%}
              <p class="z-price">{{ item.final_line_price | money }}</p>
              <div class="z-cart-row__controls">
                <input type="number" name="updates[]" value="{{ item.quantity }}" min="0" aria-label="Quantity" class="z-qty-input">
                <a href="{{ item.url_to_remove }}" class="z-link-muted">{{ 'cart.remove' | t }}</a>
              </div>
            </div>
          </li>
        {%- endfor -%}
      </ul>

      <div class="z-cart-summary">
        <div class="z-summary-line">
          <span>{{ 'cart.subtotal' | t }}</span>
          <strong>{{ cart.total_price | money }}</strong>
        </div>
        <div class="z-cart-actions">
          <button type="submit" name="update" class="z-btn z-btn--outline">{{ 'cart.update' | t }}</button>
          <button type="submit" name="checkout" class="z-btn z-btn--solid">{{ 'cart.checkout' | t }}</button>
        </div>
      </div>
    </form>
  {%- endif -%}
</section>

{% schema %}
{
  "name": "Main Cart",
  "settings": []
}
{% endschema %}
`;

const SECTION_MAIN_SEARCH_LIQUID = `<section class="z-section z-container">
  <form action="{{ routes.search_url }}" method="get" role="search" class="z-search-form z-search-form--page">
    <input type="hidden" name="type" value="product">
    <label for="PageSearchInput" class="z-label">{{ 'header.search' | t }}</label>
    <div class="z-search-input-wrap">
      <input
        id="PageSearchInput"
        type="search"
        name="q"
        value="{{ search.terms | escape }}"
        class="z-search-input"
        placeholder="{{ 'search.placeholder' | t }}"
      >
      <button type="submit" class="z-btn z-btn--solid">{{ 'header.search' | t }}</button>
    </div>
  </form>

  {%- if search.performed -%}
    {%- if search.results_count == 0 -%}
      <div class="z-empty">
        <p>{{ 'search.no_results' | t }}</p>
      </div>
    {%- else -%}
      <div class="z-grid z-grid--cols-3">
        {%- for item in search.results -%}
          {%- if item.object_type == 'product' -%}
            {% render 'product-card', product: item %}
          {%- endif -%}
        {%- endfor -%}
      </div>
    {%- endif -%}
  {%- endif -%}
</section>

{% schema %}
{
  "name": "Main Search",
  "settings": []
}
{% endschema %}
`;

const SECTION_MAIN_PAGE_LIQUID = `<section class="z-section z-container z-prose">
  <h1 class="z-heading">{{ page.title | escape }}</h1>
  <div class="z-body-copy">{{ page.content }}</div>
</section>

{% schema %}
{
  "name": "Main Page",
  "settings": []
}
{% endschema %}
`;

const SECTION_MAIN_404_LIQUID = `<section class="z-section z-container z-empty">
  <h1 class="z-heading">404</h1>
  <p class="z-subcopy">Page not found.</p>
  <a href="{{ routes.root_url }}" class="z-btn z-btn--solid">{{ 'cart.continue_shopping' | t }}</a>
</section>

{% schema %}
{
  "name": "404 Page",
  "settings": []
}
{% endschema %}
`;

const SECTION_FOOTER_LIQUID = `<footer class="z-footer" role="contentinfo">
  <div class="z-container">
    <div class="z-footer__newsletter">
      <h3 class="z-footer__title">{{ 'footer.newsletter_heading' | t }}</h3>
      <p class="z-meta">{{ 'footer.newsletter_sub' | t }}</p>
      {% form 'customer', class: 'z-newsletter-form' %}
        <input type="hidden" name="contact[tags]" value="newsletter">
        <input
          type="email"
          name="contact[email]"
          required
          placeholder="{{ 'footer.email_placeholder' | t }}"
          aria-label="{{ 'footer.email_placeholder' | t }}"
          class="z-input"
        >
        <button type="submit" class="z-btn z-btn--solid">{{ 'footer.subscribe' | t }}</button>
        {%- if form.posted_successfully? -%}
          <p class="z-meta">{{ 'footer.subscribed' | t }}</p>
        {%- endif -%}
      {% endform %}
    </div>

    <div class="z-footer__bottom">
      <span class="z-wordmark z-wordmark--sm">{{ settings.brand_wordmark | default: shop.name | escape }}</span>
      <p class="z-meta">&copy; {{ 'now' | date: '%Y' }} {{ shop.name | escape }}. All rights reserved.</p>
    </div>
  </div>
</footer>

{% schema %}
{
  "name": "Footer",
  "settings": []
}
{% endschema %}
`;

const SNIPPET_PRODUCT_CARD_LIQUID = `<article class="z-card" data-product-card>
  <div class="z-card__media">
    <a href="{{ product.url }}" class="z-card__link" aria-label="{{ product.title | escape }}">
      {%- if product.featured_image -%}
        {%- assign card_alt = product.featured_image.alt | default: product.title -%}
        {{
          product.featured_image
          | image_url: width: 900
          | image_tag:
            loading: 'lazy',
            class: 'z-card__img',
            alt: card_alt
        }}
      {%- else -%}
        <div class="z-card__fallback">{{ product.title | escape }}</div>
      {%- endif -%}
    </a>

    {%- if product.available -%}
      <button
        type="button"
        class="z-quick-trigger"
        aria-label="{{ 'catalog.quick_add' | t }} {{ product.title | escape }}"
        data-quick-open
      >+</button>

      <div class="z-quick-panel" data-quick-panel hidden>
        <div class="z-quick-panel__head">
          <span>{{ 'catalog.select_size' | t }}</span>
          <button type="button" class="z-quick-close" aria-label="{{ 'accessibility.close' | t }}" data-quick-close>&times;</button>
        </div>
        <div class="z-quick-sizes">
          {%- for variant in product.variants limit: 9 -%}
            <button
              type="button"
              class="z-quick-size-btn"
              data-quick-add="{{ variant.id }}"
              {% unless variant.available %}disabled{% endunless %}
            >
              {{ variant.title | replace: 'Default Title', 'OS' | escape }}
            </button>
          {%- endfor -%}
        </div>
      </div>
    {%- endif -%}
  </div>

  <div class="z-card__meta">
    <div class="z-card__meta-top">
      <p class="z-meta">
        {{ product.type | default: shop.name | escape }}
        {%- unless product.available -%} &middot; {{ 'catalog.sold_out' | t }}{%- endunless -%}
      </p>
      {%- for option in product.options_with_values -%}
        {%- assign opt_lower = option.name | downcase -%}
        {%- if opt_lower == 'cor' or opt_lower == 'color' or opt_lower == 'colour' -%}
          <div class="z-swatches" aria-label="{{ option.name | escape }}">
            {%- for val in option.values limit: 4 -%}
              <span class="z-swatch" data-swatch-name="{{ val | escape }}" title="{{ val | escape }}"></span>
            {%- endfor -%}
          </div>
        {%- endif -%}
      {%- endfor -%}
    </div>

    <div class="z-card__row">
      <h3 class="z-card__title">
        <a href="{{ product.url }}">{{ product.title | escape }}</a>
      </h3>
      <span class="z-price">{{ product.price | money }}</span>
    </div>
  </div>
</article>
`;

const SNIPPET_CART_DRAWER_LIQUID = `<div id="cart-drawer" class="z-overlay z-overlay--right" role="dialog" aria-modal="true" aria-label="{{ 'cart.title' | t }}" hidden>
  <div class="z-drawer z-drawer--right">
    <div class="z-drawer__head">
      <span class="z-drawer__title">{{ 'cart.title' | t }} (<span data-cart-count>{{ cart.item_count }}</span>)</span>
      <button type="button" class="z-icon-btn" aria-label="{{ 'accessibility.close' | t }}" data-close-drawer>&times;</button>
    </div>

    <div class="z-shipping-bar" data-shipping-bar hidden>
      <p class="z-meta" data-shipping-text></p>
      <div class="z-shipping-track"><div class="z-shipping-fill" data-shipping-fill></div></div>
    </div>

    <div class="z-drawer__body" data-cart-drawer-items>
      <p class="z-meta">{{ 'cart.empty' | t }}</p>
    </div>

    <div class="z-drawer__foot">
      <div class="z-summary-line">
        <span>{{ 'cart.subtotal' | t }}</span>
        <strong data-cart-subtotal>{{ cart.total_price | money }}</strong>
      </div>
      <a href="/checkout" class="z-btn z-btn--solid z-btn--full">{{ 'cart.checkout' | t }}</a>
    </div>
  </div>
</div>
`;

const ASSETS_THEME_CSS = `/* B-DIBODY Editorial Atelier — Shopify Online Store 2.0 Theme */
*, *::before, *::after { box-sizing: border-box; }
html { font-family: "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif; color: var(--color-ink, #0a0a0a); background: var(--color-bg, #ffffff); -webkit-font-smoothing: antialiased; }
body { margin: 0; }
a { color: inherit; text-decoration: none; }
button, input, select { font: inherit; }
img { display: block; max-width: 100%; }

.skip-link { position: absolute; left: -9999px; }
.skip-link:focus { left: 16px; top: 16px; z-index: 100; background: #0a0a0a; color: #fff; padding: 8px 14px; font-size: 12px; }

.z-container { max-width: 1440px; margin: 0 auto; padding: 0 20px; }
@media (min-width: 768px) { .z-container { padding: 0 32px; } }

/* Didone Serif Wordmark */
.z-wordmark { font-family: "Bodoni Moda", Georgia, serif; font-size: 28px; font-weight: 500; letter-spacing: -0.07em; line-height: 0.9; white-space: nowrap; }
.z-wordmark--sm { font-size: 22px; }
.z-logo-img { height: 28px; width: auto; }

/* Header (3-Zone Sticky Contract) */
.z-header { position: sticky; top: 0; z-index: 40; height: 60px; background: rgba(255,255,255,0.95); backdrop-filter: blur(8px); border-bottom: 1px solid var(--color-border, #e5e5e5); }
.z-header__inner { height: 100%; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.z-header__brand, .z-header__actions { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.z-header__nav { display: none; align-items: center; gap: 28px; font-size: 14px; }
@media (min-width: 768px) { .z-header__nav { display: flex; } .z-mobile-only { display: none !important; } }

.z-nav-link { background: none; border: 0; border-bottom: 1px solid transparent; padding: 6px 0; color: #404040; cursor: pointer; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; transition: color 150ms, border-color 150ms; }
.z-nav-link:hover, .z-nav-link.is-active { color: #0a0a0a; border-bottom-color: #0a0a0a; }
.z-icon-btn { width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; background: transparent; border: 0; cursor: pointer; font-size: 22px; color: #0a0a0a; }
.z-icon-btn--bordered { border: 1px solid #e5e5e5; }
.z-bag-btn { padding: 9px 16px; background: #0a0a0a; color: #fff; border: 0; font-size: 12px; font-weight: 500; letter-spacing: 0.04em; cursor: pointer; white-space: nowrap; font-variant-numeric: tabular-nums; }
.z-bag-btn:hover { background: #262626; }

/* Full-Bleed Editorial Hero Carousel */
.z-hero { position: relative; width: 100%; height: 74vh; min-height: 520px; max-height: 820px; overflow: hidden; background: #141414; }
.z-hero__slide { position: absolute; inset: 0; opacity: 0; pointer-events: none; transition: opacity 320ms ease; }
.z-hero__slide.is-active { opacity: 1; pointer-events: auto; }
.z-hero__img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 18%; }
.z-hero__placeholder { width: 100%; height: 100%; background: linear-gradient(135deg, #171717, #35322e); }
.z-hero__scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.22) 50%, rgba(0,0,0,0.08) 100%); }
.z-hero__content { position: absolute; inset: auto 0 0 0; padding-bottom: 48px; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 24px; }
.z-hero__copy { max-width: 580px; color: #ffffff; }
.z-hero__kicker { font-size: 12px; letter-spacing: 0.06em; color: #e5e5e5; margin: 0 0 12px; }
.z-hero__title { font-family: "Bodoni Moda", Georgia, serif; font-size: clamp(2rem, 4.5vw, 3.75rem); font-weight: 400; line-height: 1.05; letter-spacing: -0.02em; margin: 0; text-wrap: balance; }
.z-hero__subtitle { margin: 12px 0 24px; font-size: 15px; line-height: 1.55; color: #e5e5e5; max-width: 460px; }
.z-hero__controls { display: flex; align-items: center; gap: 16px; color: #fff; }
.z-hero__index { font-size: 12px; letter-spacing: 0.08em; font-variant-numeric: tabular-nums; }
.z-hero__arrows { display: inline-flex; border: 1px solid rgba(255,255,255,0.4); background: rgba(0,0,0,0.25); }
.z-hero__arrow { width: 40px; height: 40px; border: 0; background: transparent; color: #fff; font-size: 20px; cursor: pointer; }
.z-hero__arrow + .z-hero__arrow { border-left: 1px solid rgba(255,255,255,0.4); }
.z-hero__arrow:hover { background: #fff; color: #0a0a0a; }

/* Buttons */
.z-btn { display: inline-flex; align-items: center; justify-content: center; padding: 12px 24px; font-size: 12px; font-weight: 500; letter-spacing: 0.06em; border: 1px solid #0a0a0a; cursor: pointer; white-space: nowrap; transition: background 150ms, color 150ms; }
.z-btn--solid { background: #0a0a0a; color: #ffffff; }
.z-btn--solid:hover { background: #262626; }
.z-btn--white { background: #ffffff; color: #0a0a0a; border-color: #ffffff; }
.z-btn--white:hover { background: #f2f2f2; }
.z-btn--outline { background: #ffffff; color: #0a0a0a; }
.z-btn--full { width: 100%; }
.z-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* Catalog & Product Grid */
.z-section { padding-top: 56px; padding-bottom: 64px; }
.z-section-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; padding-bottom: 24px; border-bottom: 1px solid var(--color-border, #e5e5e5); }
.z-heading { font-family: "Bodoni Moda", Georgia, serif; font-size: clamp(1.75rem, 3vw, 2.5rem); font-weight: 400; letter-spacing: -0.02em; margin: 0; }
.z-subcopy { margin: 6px 0 0; font-size: 14px; color: var(--color-muted, #666); }
.z-toolbar-right { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.z-count { font-size: 12px; color: var(--color-muted, #666); font-variant-numeric: tabular-nums; }
.z-sort-wrap { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; color: #666; }
.z-select { height: 36px; padding: 0 10px; border: 1px solid #d4d4d4; background: #fff; font-size: 12px; }

.z-density { display: none; align-items: center; gap: 6px; padding-left: 12px; border-left: 1px solid #e5e5e5; }
@media (min-width: 1024px) { .z-density { display: flex; } }
.z-density__label { font-size: 12px; color: #666; margin-right: 4px; }
.z-density__btn { width: 32px; height: 32px; border: 1px solid #e5e5e5; background: #fff; font-size: 12px; cursor: pointer; font-variant-numeric: tabular-nums; }
.z-density__btn.is-active { background: #0a0a0a; color: #fff; border-color: #0a0a0a; }

.z-grid { margin-top: 32px; display: grid; gap: 44px 24px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
@media (min-width: 1024px) {
  .z-grid--cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .z-grid--cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .z-grid--cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

/* 3:4 Portrait Lookbook Card */
.z-card { display: flex; flex-direction: column; }
.z-card__media { position: relative; aspect-ratio: 3 / 4; background: var(--color-surface, #f5f4f2); overflow: hidden; }
.z-card__img { width: 100%; height: 100%; object-fit: cover; object-position: top; transition: transform 400ms ease; }
.z-card:hover .z-card__img { transform: scale(1.025); }
.z-card__fallback { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; padding: 20px; text-align: center; font-size: 13px; color: #737373; }
.z-card__meta { padding-top: 12px; }
.z-card__meta-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.z-swatches { display: inline-flex; align-items: center; gap: 5px; }
.z-swatch { width: 11px; height: 11px; border: 1px solid #d4d4d4; background: #262626; display: inline-block; }
.z-meta { font-size: 12px; color: var(--color-muted, #666); margin: 0; }
.z-card__row { margin-top: 4px; display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.z-card__title { margin: 0; font-size: 15px; font-weight: 500; line-height: 1.35; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.z-card__title a:hover { text-decoration: underline; text-underline-offset: 4px; }
.z-price { font-size: 14px; font-variant-numeric: tabular-nums; white-space: nowrap; }

/* Inline Quick-Add + Size Strip */
.z-quick-trigger { position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%); width: 36px; height: 36px; background: rgba(255,255,255,0.95); border: 1px solid #e5e5e5; font-size: 18px; cursor: pointer; opacity: 0.95; transition: opacity 150ms, background 150ms, color 150ms; }
@media (min-width: 768px) { .z-quick-trigger { opacity: 0; } .z-card:hover .z-quick-trigger, .z-quick-trigger:focus { opacity: 1; } }
.z-quick-trigger:hover { background: #0a0a0a; color: #fff; border-color: #0a0a0a; }
.z-quick-panel { position: absolute; inset: auto 0 0 0; background: rgba(255,255,255,0.97); border-top: 1px solid #e5e5e5; padding: 12px; }
.z-quick-panel__head { display: flex; align-items: center; justify-content: space-between; font-size: 11px; margin-bottom: 8px; }
.z-quick-close { background: none; border: 0; font-size: 16px; cursor: pointer; }
.z-quick-sizes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.z-quick-size-btn { padding: 6px 4px; font-size: 11px; border: 1px solid #d4d4d4; background: #fff; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.z-quick-size-btn:hover:not(:disabled) { background: #0a0a0a; color: #fff; border-color: #0a0a0a; }
.z-quick-size-btn:disabled { color: #c4c4c4; text-decoration: line-through; cursor: not-allowed; }

/* Editorial Story */
.z-story { background: #f8f7f5; border-top: 1px solid var(--color-border, #e5e5e5); padding: 72px 0; }
.z-story__grid { display: grid; gap: 40px; grid-template-columns: 1fr; align-items: stretch; }
@media (min-width: 1024px) { .z-story__grid { grid-template-columns: 7fr 5fr; } }
.z-story__media { background: #ebe9e4; min-height: 340px; overflow: hidden; }
.z-story__img { width: 100%; height: 100%; object-fit: cover; }
.z-story__placeholder { width: 100%; height: 100%; min-height: 360px; background: linear-gradient(135deg, #dedad2, #f1eee8); }
.z-story__content { display: flex; flex-direction: column; justify-content: space-between; gap: 32px; }
.z-kicker { font-size: 12px; letter-spacing: 0.06em; color: #666; margin: 0 0 10px; }
.z-body-copy { font-size: 15px; line-height: 1.65; color: #525252; margin: 16px 0 0; }
.z-story__footer { padding-top: 24px; border-top: 1px solid #d4d4d4; display: flex; flex-direction: column; gap: 24px; align-items: flex-start; }
.z-stats { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.z-stat-val { margin: 0; font-size: 20px; font-weight: 500; font-variant-numeric: tabular-nums; }
.z-stat-lbl { margin: 4px 0 0; font-size: 12px; color: #666; }

/* Product Detail Page */
.z-pdp { display: grid; gap: 40px; grid-template-columns: 1fr; }
@media (min-width: 1024px) { .z-pdp { grid-template-columns: 7fr 5fr; } }
.z-pdp__gallery { display: grid; gap: 16px; }
.z-pdp__frame { background: #f5f4f2; aspect-ratio: 3 / 4; overflow: hidden; }
.z-pdp__img { width: 100%; height: 100%; object-fit: cover; object-position: top; }
.z-pdp__sticky { position: sticky; top: 92px; }
.z-pdp__title { margin-top: 8px; }
.z-pdp__price { font-size: 18px; font-weight: 500; margin: 12px 0 20px; font-variant-numeric: tabular-nums; }
.z-pdp__desc { font-size: 14px; line-height: 1.65; color: #525252; margin-bottom: 24px; }
.z-pdp__variants { margin-bottom: 20px; padding-top: 20px; border-top: 1px solid #e5e5e5; }
.z-label { display: block; font-size: 12px; color: #666; margin-bottom: 10px; }
.z-size-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.z-size-btn { padding: 10px 8px; font-size: 12px; border: 1px solid #d4d4d4; background: #fff; cursor: pointer; }
.z-size-btn.is-selected { background: #0a0a0a; color: #fff; border-color: #0a0a0a; }
.z-size-btn:disabled { color: #c4c4c4; text-decoration: line-through; cursor: not-allowed; }
.z-error { color: #b91c1c; font-size: 12px; margin: 8px 0; }
.z-accordions { margin-top: 24px; border-top: 1px solid #e5e5e5; }
.z-accordion { border-bottom: 1px solid #e5e5e5; padding: 14px 0; font-size: 13px; }
.z-accordion summary { cursor: pointer; font-weight: 500; }
.z-accordion p { margin: 10px 0 0; color: #525252; line-height: 1.6; }

/* Drawers, Shipping Bar & Search Overlay */
.z-overlay { position: fixed; inset: 0; z-index: 60; background: rgba(0,0,0,0.45); display: flex; }
.z-overlay--right { justify-content: flex-end; }
.z-drawer { width: 100%; max-width: 440px; height: 100%; background: #fff; display: flex; flex-direction: column; }
.z-drawer__head { padding: 16px 24px; border-bottom: 1px solid #e5e5e5; display: flex; align-items: center; justify-content: space-between; }
.z-drawer__title { font-size: 13px; font-weight: 500; letter-spacing: 0.04em; }
.z-shipping-bar { padding: 12px 24px; background: #fafafa; border-bottom: 1px solid #e5e5e5; }
.z-shipping-track { margin-top: 8px; height: 3px; background: #e5e5e5; overflow: hidden; }
.z-shipping-fill { height: 100%; background: #0a0a0a; width: 0; transition: width 250ms ease; }
.z-drawer__body { flex: 1; overflow-y: auto; padding: 24px; }
.z-drawer__foot { padding: 20px 24px; border-top: 1px solid #e5e5e5; display: flex; flex-direction: column; gap: 14px; }
.z-menu-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 16px; }
.z-menu-item { font-size: 14px; color: #404040; }
.z-menu-item--strong { font-size: 16px; font-weight: 500; color: #0a0a0a; }

.z-search-overlay { position: fixed; inset: 0; z-index: 60; background: #fff; overflow-y: auto; padding: 24px 0 48px; }
.z-search-overlay__head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 20px; border-bottom: 1px solid #e5e5e5; }
.z-search-form { margin-top: 40px; max-width: 720px; }
.z-search-input-wrap { display: flex; gap: 12px; border-bottom: 2px solid #0a0a0a; padding-bottom: 10px; }
.z-search-input { flex: 1; border: 0; font-size: 24px; font-weight: 300; outline: none; background: transparent; }

/* Cart Rows & Footer */
.z-cart-list { list-style: none; margin: 0; padding: 0; }
.z-cart-row { display: flex; gap: 16px; padding: 16px 0; border-bottom: 1px solid #e5e5e5; }
.z-cart-row__thumb { width: 76px; height: 102px; background: #f5f4f2; flex-shrink: 0; overflow: hidden; }
.z-cart-row__thumb img { width: 100%; height: 100%; object-fit: cover; }
.z-cart-row__info { flex: 1; min-width: 0; }
.z-cart-row__title { font-size: 14px; font-weight: 500; display: block; margin-bottom: 4px; }
.z-cart-row__controls { margin-top: 10px; display: flex; align-items: center; gap: 12px; }
.z-qty-btn { width: 28px; height: 28px; border: 1px solid #d4d4d4; background: #fff; cursor: pointer; }
.z-qty-input { width: 64px; height: 34px; border: 1px solid #d4d4d4; padding: 0 8px; }
.z-link-muted { font-size: 12px; color: #737373; text-decoration: underline; cursor: pointer; background: none; border: 0; }
.z-summary-line { display: flex; justify-content: space-between; font-size: 14px; font-variant-numeric: tabular-nums; }
.z-cart-actions { margin-top: 16px; display: flex; gap: 12px; }
.z-empty { text-align: center; padding: 64px 20px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.z-pagination { margin-top: 40px; text-align: center; font-size: 13px; }

.z-footer { border-top: 1px solid var(--color-border, #e5e5e5); padding: 56px 0 40px; background: #fff; }
.z-footer__newsletter { max-width: 480px; padding-bottom: 40px; border-bottom: 1px solid #e5e5e5; }
.z-footer__title { margin: 0 0 6px; font-size: 14px; font-weight: 500; }
.z-newsletter-form { margin-top: 14px; display: flex; gap: 8px; flex-wrap: wrap; }
.z-input { flex: 1; min-width: 220px; height: 40px; padding: 0 12px; border: 1px solid #d4d4d4; font-size: 13px; }
.z-footer__bottom { padding-top: 28px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
`;

const ASSETS_THEME_JS = `(() => {
  const SWATCH_COLORS = {
    preto: '#141414', black: '#141414', branco: '#F7F7F5', white: '#F7F7F5',
    'off white': '#F3EFE7', bege: '#D5C7B2', areia: '#CFC4B2', marrom: '#4A3428',
    chocolate: '#3F2B21', dourado: '#C5A25D', gold: '#C5A25D', prata: '#B8BDC2',
    turquesa: '#1F8A9C', azul: '#2E5B88', marinho: '#1B2436', verde: '#2E5A44',
    rosa: '#D28A9B', vermelho: '#9E2329', vinho: '#5A1B24', cinza: '#7A7D82',
    nude: '#D6B8A3', caramelo: '#A66D3F', amarelo: '#D9B44A', laranja: '#C86428'
  };

  document.querySelectorAll('[data-swatch-name]').forEach((el) => {
    const raw = (el.getAttribute('data-swatch-name') || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\\u0300-\\u036f]/g, '');
    for (const key in SWATCH_COLORS) {
      if (raw.includes(key)) {
        el.style.backgroundColor = SWATCH_COLORS[key];
        break;
      }
    }
  });

  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const formatMoney = (cents) => {
    const template = document.body.dataset.moneyFormat || '{{amount}}';
    const amount = Number(cents || 0) / 100;
    const dotFormatted = amount.toFixed(2);
    const commaFormatted = dotFormatted.replace('.', ',');
    return template
      .replace(/\\{\\{\\s*amount_with_comma_separator\\s*\\}\\}/g, commaFormatted)
      .replace(/\\{\\{\\s*amount_no_decimals\\s*\\}\\}/g, String(Math.round(amount)))
      .replace(/\\{\\{\\s*amount\\s*\\}\\}/g, dotFormatted);
  };

  const closeAllOverlays = () => {
    document.querySelectorAll('.z-overlay, .z-search-overlay').forEach((el) => {
      el.setAttribute('hidden', '');
    });
  };

  // Hero Carousel
  const setHeroSlide = (carousel, nextIndex) => {
    const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
    if (slides.length <= 1) return;
    const safeIdx = (nextIndex + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === safeIdx));
    carousel.dataset.activeIndex = String(safeIdx);
  };

  document.addEventListener('click', (e) => {
    const prevHero = e.target.closest('[data-hero-prev]');
    if (prevHero) {
      const carousel = prevHero.closest('[data-hero-carousel]');
      const current = Number(carousel.dataset.activeIndex || 0);
      setHeroSlide(carousel, current - 1);
      return;
    }

    const nextHero = e.target.closest('[data-hero-next]');
    if (nextHero) {
      const carousel = nextHero.closest('[data-hero-carousel]');
      const current = Number(carousel.dataset.activeIndex || 0);
      setHeroSlide(carousel, current + 1);
      return;
    }

    const opener = e.target.closest('[data-open-drawer]');
    if (opener) {
      const id = opener.getAttribute('data-open-drawer');
      const target = id ? document.getElementById(id) : null;
      if (target) {
        closeAllOverlays();
        target.removeAttribute('hidden');
        if (id === 'cart-drawer') refreshCartDrawer();
        const input = target.querySelector('input[type="search"]');
        if (input) input.focus();
      }
      return;
    }

    if (e.target.closest('[data-close-drawer]') || e.target.classList.contains('z-overlay')) {
      closeAllOverlays();
      return;
    }

    const colBtn = e.target.closest('[data-grid-cols]');
    if (colBtn) {
      const section = colBtn.closest('[data-catalog-section]');
      const grid = section && section.querySelector('[data-product-grid]');
      const cols = colBtn.getAttribute('data-grid-cols');
      if (grid && cols) {
        grid.classList.remove('z-grid--cols-2', 'z-grid--cols-3', 'z-grid--cols-4');
        grid.classList.add('z-grid--cols-' + cols);
        section.querySelectorAll('[data-grid-cols]').forEach((b) => b.classList.remove('is-active'));
        colBtn.classList.add('is-active');
      }
      return;
    }

    const quickOpen = e.target.closest('[data-quick-open]');
    if (quickOpen) {
      const card = quickOpen.closest('[data-product-card]');
      const panel = card && card.querySelector('[data-quick-panel]');
      if (panel) panel.removeAttribute('hidden');
      return;
    }

    const quickClose = e.target.closest('[data-quick-close]');
    if (quickClose) {
      const panel = quickClose.closest('[data-quick-panel]');
      if (panel) panel.setAttribute('hidden', '');
      return;
    }

    const quickAddBtn = e.target.closest('[data-quick-add]');
    if (quickAddBtn) {
      const variantId = Number(quickAddBtn.getAttribute('data-quick-add'));
      if (variantId) addToCart(variantId, 1);
      return;
    }

    const pickVariant = e.target.closest('[data-pick-variant]');
    if (pickVariant) {
      const root = pickVariant.closest('[data-pdp-root]');
      const input = root && root.querySelector('[data-variant-id-input]');
      const priceEl = root && root.querySelector('[data-pdp-price]');
      if (input) input.value = pickVariant.getAttribute('data-pick-variant');
      if (priceEl && pickVariant.getAttribute('data-variant-price')) {
        priceEl.textContent = pickVariant.getAttribute('data-variant-price');
      }
      root.querySelectorAll('[data-pick-variant]').forEach((b) => b.classList.remove('is-selected'));
      pickVariant.classList.add('is-selected');
      return;
    }

    const cartStep = e.target.closest('[data-cart-step]');
    if (cartStep) {
      const key = cartStep.getAttribute('data-item-key');
      const nextQty = Number(cartStep.getAttribute('data-next-qty'));
      if (key != null && Number.isFinite(nextQty)) {
        updateCartLine(key, Math.max(0, nextQty));
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllOverlays();
  });

  document.addEventListener('change', (e) => {
    const sortSelect = e.target.closest('[data-collection-sort]');
    if (sortSelect) {
      const url = new URL(window.location.href);
      url.searchParams.set('sort_by', sortSelect.value);
      window.location.href = url.toString();
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-ajax-product-form]');
    if (!form) return;
    e.preventDefault();
    const idInput = form.querySelector('[data-variant-id-input]');
    const variantId = idInput ? Number(idInput.value) : 0;
    if (variantId) addToCart(variantId, 1);
  });

  async function addToCart(variantId, quantity) {
    const res = await fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: variantId, quantity }),
    });
    if (res.ok) {
      await refreshCartDrawer();
      const drawer = document.getElementById('cart-drawer');
      if (drawer) drawer.removeAttribute('hidden');
    }
  }

  async function updateCartLine(key, quantity) {
    await fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: key, quantity }),
    });
    await refreshCartDrawer();
  }

  async function refreshCartDrawer() {
    try {
      const res = await fetch('/cart.js');
      if (!res.ok) return;
      const cart = await res.json();
      document.querySelectorAll('[data-cart-count]').forEach((el) => {
        el.textContent = String(cart.item_count || 0);
      });
      const subtotalEl = document.querySelector('[data-cart-subtotal]');
      if (subtotalEl) subtotalEl.textContent = formatMoney(cart.total_price);

      const threshold = Number(document.body.dataset.freeShippingCents || 0);
      const shippingBar = document.querySelector('[data-shipping-bar]');
      const shippingText = document.querySelector('[data-shipping-text]');
      const shippingFill = document.querySelector('[data-shipping-fill]');
      if (shippingBar && threshold > 0 && cart.item_count > 0) {
        shippingBar.removeAttribute('hidden');
        const remaining = Math.max(0, threshold - Number(cart.total_price || 0));
        const pct = Math.min(100, Math.round((Number(cart.total_price || 0) / threshold) * 100));
        if (shippingFill) shippingFill.style.width = pct + '%';
        if (shippingText) {
          shippingText.textContent =
            remaining === 0
              ? document.body.dataset.freeShippingUnlocked || 'Free shipping unlocked.'
              : formatMoney(remaining) + ' left for free shipping';
        }
      } else if (shippingBar) {
        shippingBar.setAttribute('hidden', '');
      }

      const container = document.querySelector('[data-cart-drawer-items]');
      if (!container) return;

      if (!cart.items || cart.items.length === 0) {
        container.innerHTML = '<p class="z-meta">' + escapeHtml(document.body.dataset.emptyCartLabel || 'Empty') + '</p>';
        return;
      }

      const removeLabel = escapeHtml(document.body.dataset.removeLabel || 'Remove');
      const rows = cart.items
        .map((item) => {
          const title = escapeHtml(item.product_title);
          const variant = item.variant_title ? escapeHtml(item.variant_title) : '';
          const key = escapeHtml(item.key);
          const linePrice = escapeHtml(formatMoney(item.final_line_price));
          const img = item.image ? '<img src="' + escapeHtml(item.image) + '" alt="' + title + '">' : '';
          return (
            '<li class="z-cart-row">' +
              '<div class="z-cart-row__thumb">' + img + '</div>' +
              '<div class="z-cart-row__info">' +
                '<span class="z-cart-row__title">' + title + '</span>' +
                (variant ? '<p class="z-meta">' + variant + '</p>' : '') +
                '<p class="z-price">' + linePrice + '</p>' +
                '<div class="z-cart-row__controls">' +
                  '<button type="button" class="z-qty-btn" data-cart-step data-item-key="' + key + '" data-next-qty="' + (item.quantity - 1) + '">-</button>' +
                  '<span>' + Number(item.quantity) + '</span>' +
                  '<button type="button" class="z-qty-btn" data-cart-step data-item-key="' + key + '" data-next-qty="' + (item.quantity + 1) + '">+</button>' +
                  '<button type="button" class="z-link-muted" data-cart-step data-item-key="' + key + '" data-next-qty="0">' + removeLabel + '</button>' +
                '</div>' +
              '</div>' +
            '</li>'
          );
        })
        .join('');

      container.innerHTML = '<ul class="z-cart-list">' + rows + '</ul>';
    } catch {
      // Ignore transient network errors
    }
  }
})();
`;

export function generateShopifyLiquidThemeFiles(): ThemeFile[] {
  return [
    { path: 'layout/theme.liquid', category: 'layout', description: 'Root Shopify layout with Bodoni Moda & DM Sans fonts, money format, and AJAX cart drawer', content: THEME_LIQUID },
    { path: 'config/settings_schema.json', category: 'config', description: 'Shopify Theme Editor customization settings (Wordmark, Colors, Free Shipping)', content: SETTINGS_SCHEMA_JSON },
    { path: 'config/settings_data.json', category: 'config', description: 'Default B-DIBODY editorial theme preset', content: SETTINGS_DATA_JSON },
    { path: 'sections/header-group.json', category: 'sections', description: 'Online Store 2.0 header section group', content: HEADER_GROUP_JSON },
    { path: 'sections/footer-group.json', category: 'sections', description: 'Online Store 2.0 footer section group', content: FOOTER_GROUP_JSON },
    { path: 'sections/header.liquid', category: 'sections', description: '3-zone sticky header, left slide-over menu drawer, and search overlay', content: SECTION_HEADER_LIQUID },
    { path: 'sections/hero-editorial.liquid', category: 'sections', description: 'Editable multi-slide 16:9 editorial hero carousel with 01/03 index', content: SECTION_HERO_LIQUID },
    { path: 'sections/featured-catalog.liquid', category: 'sections', description: 'Homepage collection grid with 2/3/4 column view density switcher', content: SECTION_FEATURED_CATALOG_LIQUID },
    { path: 'sections/editorial-story.liquid', category: 'sections', description: '2-column craftsmanship editorial story section', content: SECTION_EDITORIAL_STORY_LIQUID },
    { path: 'sections/main-collection.liquid', category: 'sections', description: 'Collection page with native Shopify sort, view density switcher, and pagination', content: SECTION_MAIN_COLLECTION_LIQUID },
    { path: 'sections/main-list-collections.liquid', category: 'sections', description: 'All collections overview directory grid', content: SECTION_LIST_COLLECTIONS_LIQUID },
    { path: 'sections/main-product.liquid', category: 'sections', description: 'Product detail page with vertical editorial gallery, variant picker, and AJAX bag add', content: SECTION_MAIN_PRODUCT_LIQUID },
    { path: 'sections/main-cart.liquid', category: 'sections', description: 'Full-page shopping bag and native Shopify Checkout form', content: SECTION_MAIN_CART_LIQUID },
    { path: 'sections/main-search.liquid', category: 'sections', description: 'Minimalist oversized search page', content: SECTION_MAIN_SEARCH_LIQUID },
    { path: 'sections/main-page.liquid', category: 'sections', description: 'Standard editorial content page', content: SECTION_MAIN_PAGE_LIQUID },
    { path: 'sections/main-404.liquid', category: 'sections', description: 'Minimalist 404 page', content: SECTION_MAIN_404_LIQUID },
    { path: 'sections/footer.liquid', category: 'sections', description: 'Native Shopify customer newsletter signup and copyright footer', content: SECTION_FOOTER_LIQUID },
    { path: 'snippets/product-card.liquid', category: 'snippets', description: '3:4 portrait lookbook card with Cor swatches and inline quick-add variant strip', content: SNIPPET_PRODUCT_CARD_LIQUID },
    { path: 'snippets/cart-drawer.liquid', category: 'snippets', description: 'Slide-over AJAX shopping bag drawer with free shipping bar and /checkout link', content: SNIPPET_CART_DRAWER_LIQUID },
    { path: 'templates/index.json', category: 'templates', description: 'Homepage JSON template (Hero Carousel, Featured Catalog, Editorial Story)', content: TEMPLATE_INDEX_JSON },
    { path: 'templates/collection.json', category: 'templates', description: 'Collection page JSON template', content: TEMPLATE_COLLECTION_JSON },
    { path: 'templates/list-collections.json', category: 'templates', description: 'All collections list JSON template', content: TEMPLATE_LIST_COLLECTIONS_JSON },
    { path: 'templates/product.json', category: 'templates', description: 'Product detail JSON template', content: TEMPLATE_PRODUCT_JSON },
    { path: 'templates/cart.json', category: 'templates', description: 'Cart page JSON template', content: TEMPLATE_CART_JSON },
    { path: 'templates/search.json', category: 'templates', description: 'Search page JSON template', content: TEMPLATE_SEARCH_JSON },
    { path: 'templates/page.json', category: 'templates', description: 'Page JSON template', content: TEMPLATE_PAGE_JSON },
    { path: 'templates/404.json', category: 'templates', description: '404 JSON template', content: TEMPLATE_404_JSON },
    { path: 'assets/theme.css', category: 'assets', description: 'Architectural white/black ZARA-inspired stylesheet', content: ASSETS_THEME_CSS },
    { path: 'assets/theme.js', category: 'assets', description: 'Zero-dependency hero carousel, AJAX cart drawer, quick-add, and swatch script', content: ASSETS_THEME_JS },
    { path: 'locales/en.default.json', category: 'locales', description: 'Required English default Shopify theme locale', content: LOCALE_EN_JSON },
    { path: 'locales/pt-BR.json', category: 'locales', description: 'Brazilian Portuguese storefront locale for b-dibody', content: LOCALE_PT_BR_JSON },
  ];
}
