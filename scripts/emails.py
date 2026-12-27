# Gera os modelos dos e-mails do Klaviyo em docs/emails/*.html (e a versão em texto, *.txt).
# Os três e-mails dividem as mesmas partes (topo, logo, itens com capa, ofertas, ajuda e rodapé), no estilo
# de e-mail de loja grande: saudação, o que a pessoa recebeu, resumo do pedido e "You might also like".
# Os dados vêm dos eventos do site (api/_lib/email-data.js): Items[] e Recommendations[] com capa, preço e link.
# Visual (27/12/2026): marca nova, igual ao site. Logo pintada no topo, fundo de tinta azul-noite, título em Inter com a
# palavra em Instrument Serif, botão dourado com ponta de pincelada. As peças saem de scripts/marca.py (public/img/email/brand).
# Rodar: python scripts/emails.py  (depois copiar cada HTML para o template do Klaviyo)
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'docs', 'emails')
SITE = 'https://www.vesprowallpapers.com'

INK, PANEL, LINE, GOLD, TEXT, MUTED, DIM = '#060a10', '#0b121c', '#1d2530', '#d9b878', '#d9d9d9', '#a6a6a6', '#8a8f96'
FONT = "Inter,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif"
SERIF = "'Instrument Serif',Georgia,'Times New Roman',serif"
ART = f'{SITE}/img/email/brand'
EM = f'<em style="font-family:{SERIF};font-style:italic;font-weight:400;letter-spacing:0;">'


def head(title, preheader):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="dark" />
<meta name="supported-color-schemes" content="dark" />
<title>{title}</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Inter:wght@400;500;600;700&display=swap');</style>
<!--[if mso]><style>*{{font-family:Arial,sans-serif !important;}}</style><![endif]-->
</head>
<body style="margin:0;padding:0;background:{INK};">
  <div style="display:none;max-height:0;overflow:hidden;">{preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="{INK}" background="{ART}/fundo.jpg" style="background-color:{INK};background-image:url({ART}/fundo.jpg);">
    <tr><td align="center" style="padding:16px 12px 32px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;font-family:{FONT};">
'''


def topbar(left, right):
    return f'''        <tr><td style="padding:18px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td style="font-size:11px;letter-spacing:1px;color:{DIM};">{left}</td>
            <td align="right" style="font-size:11px;letter-spacing:1px;color:{DIM};">{right}</td>
          </tr></table>
        </td></tr>
'''


LOGO = f'''        <tr><td>
          <a href="{SITE}" style="text-decoration:none;"><img src="{ART}/topo.jpg" width="600" alt="VESPRO" style="display:block;width:100%;height:auto;border:0;border-radius:14px;font-family:{FONT};font-size:22px;color:#ffffff;" /></a>
        </td></tr>
'''


def hero(eyebrow, h1, body):
    return f'''        <tr><td align="center" style="padding:22px 40px 4px;">
          <p style="margin:0 0 10px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:{GOLD};font-weight:700;">{eyebrow}</p>
          <h1 style="margin:0;font-family:{FONT};font-weight:500;font-size:34px;line-height:1.12;letter-spacing:-0.02em;color:#ffffff;">{h1}</h1>
        </td></tr>
        <tr><td align="center" style="padding:14px 44px 6px;">
          <p style="margin:0;font-size:15px;line-height:1.6;color:{TEXT};">{body}</p>
        </td></tr>
'''


def note(text):
    """Faixa dourada curta, como a estimativa de entrega das lojas grandes."""
    return f'''        <tr><td align="center" style="padding:14px 32px 0;">
          <p style="margin:0;font-size:12px;letter-spacing:1px;color:{GOLD};">{text}</p>
        </td></tr>
'''


def divider(pad='26px 32px 0'):
    return f'''        <tr><td style="padding:{pad};"><img src="{ART}/linha.png" width="536" alt="" style="display:block;width:100%;height:auto;border:0;" /></td></tr>
'''


def section_title(text, pad='24px 32px 4px'):
    return f'''        <tr><td style="padding:{pad};">
          <p style="margin:0;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:{GOLD};font-weight:700;">{text}</p>
        </td></tr>
'''


def button(href, label, small=False, solid=True):
    if not solid:   # segunda opção: só o contorno
        return (f'<a href="{href}" style="display:inline-block;padding:10px 18px;border:1px solid #3a4048;border-radius:8px;font-size:11px;font-weight:700;'
                f'letter-spacing:0.06em;text-transform:uppercase;text-decoration:none;color:#ffffff;">{label}</a>')
    h, pad, size, end = (34, 10, 12, '-p') if small else (46, 22, 13, '')
    caps = '' if small else 'letter-spacing:0.06em;text-transform:uppercase;'
    cap = lambda side: (f'<td width="6" style="font-size:0;line-height:0;"><a href="{href}"><img src="{ART}/botao{end}-{side}.png" width="6" height="{h}" alt="" '
                        f'style="display:block;border:0;" /></a></td>')
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;"><tr>{cap("e")}'
            f'<td height="{h}" bgcolor="{GOLD}" background="{ART}/tinta.jpg" style="height:{h}px;background-color:{GOLD};background-image:url({ART}/tinta.jpg);">'
            f'<a href="{href}" style="display:block;padding:0 {pad}px;font-size:{size}px;line-height:{h}px;font-weight:700;{caps}'
            f'text-decoration:none;white-space:nowrap;color:{INK};">{label}</a></td>{cap("d")}</tr></table>')


def items(with_price):
    price = (f'{{% if item.Price %}}<p style="margin:0 0 10px;font-size:14px;color:#ffffff;">{{{{ item.Price }}}}</p>{{% endif %}}'
             if with_price else '')
    return f'''        <tr><td style="padding:18px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            {{% for item in event.Items %}}
            <tr><td style="padding:16px 0;{{% if not forloop.last %}}border-bottom:1px solid {LINE};{{% endif %}}">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
                <td width="100" valign="top"><a href="{{{{ item.DownloadLink }}}}"><img src="{{{{ item.ImageURL }}}}" width="100" alt="" style="display:block;width:100px;height:auto;border:0;border-radius:8px;" /></a></td>
                <td valign="top" style="padding-left:14px;">
                  <p style="margin:0 0 4px;font-size:15px;line-height:1.35;color:#ffffff;font-weight:600;">{{{{ item.ProductName }}}}</p>
                  <p style="margin:0 0 8px;font-size:12px;line-height:1.5;color:{MUTED};">A download button on every painting</p>
                  {price}{button('{{ item.DownloadLink }}', 'Open and download', small=True)}
                </td>
              </tr></table>
            </td></tr>
            {{% endfor %}}
          </table>
        </td></tr>
'''


def rows(pairs, bold_last=False):
    """Linhas rótulo / valor (detalhes e pagamento). Cada par pode trazer uma condição Django."""
    out = []
    for i, (label, value, cond) in enumerate(pairs):
        last = bold_last and i == len(pairs) - 1
        color = '#ffffff' if last else TEXT
        weight = '700' if last else '400'
        size = '15px' if last else '13px'
        row = (f'<tr><td style="padding:5px 0;font-size:{size};color:{MUTED if not last else "#ffffff"};font-weight:{weight};">{label}</td>'
               f'<td align="right" style="padding:5px 0;font-size:{size};color:{color};font-weight:{weight};">{value}</td></tr>')
        out.append(f'{{% if {cond} %}}{row}{{% endif %}}' if cond else row)
    body = '\n              '.join(out)
    return f'''        <tr><td style="padding:10px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              {body}
          </table>
        </td></tr>
'''


def setup():
    return section_title('Set it in 30 seconds') + f'''        <tr><td style="padding:8px 32px 0;">
          <p style="margin:0 0 6px;font-size:13px;line-height:1.55;color:{TEXT};"><b style="color:#fff;">Mac:</b> System Settings, Wallpaper, Add Photo, then pick the painting.</p>
          <p style="margin:0 0 6px;font-size:13px;line-height:1.55;color:{TEXT};"><b style="color:#fff;">Windows:</b> right-click the file and choose Set as desktop background.</p>
          <p style="margin:0;font-size:13px;line-height:1.55;color:{TEXT};"><b style="color:#fff;">iPhone:</b> open your members area, tap the painting, hold it and Save to Photos, then Share, Use as Wallpaper.</p>
        </td></tr>
'''


def recommendations(title='You might also like'):
    card = f'''<td width="33%" valign="top" style="padding:0 5px;">
                <a href="{{{{ r.URL }}}}"><img src="{{{{ r.ImageURL }}}}" width="168" alt="" style="display:block;width:100%;max-width:168px;height:auto;border:0;border-radius:8px;" /></a>
                <p style="margin:10px 0 2px;font-size:13px;line-height:1.3;color:#ffffff;font-weight:600;">VESPRO™ {{{{ r.Collection }}}}</p>
                <p style="margin:0 0 6px;font-size:11px;line-height:1.4;color:{MUTED};">{{{{ r.Note }}}}</p>
                <p style="margin:0 0 10px;font-size:13px;color:{GOLD};font-weight:700;">{{% if r.WasPrice %}}<span style="color:{DIM};font-weight:400;text-decoration:line-through;">{{{{ r.WasPrice }}}}</span> {{% endif %}}{{{{ r.Price }}}}</p>
                <a href="{{{{ r.URL }}}}" style="font-size:12px;font-weight:700;color:#ffffff;text-decoration:underline;">{{{{ r.CTA }}}} &rsaquo;</a>
              </td>'''
    return ('        {% if event.Recommendations %}\n' + divider() + section_title(title, '24px 32px 14px') +
            f'''        <tr><td style="padding:0 27px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
              {{% for r in event.Recommendations %}}{card}{{% endfor %}}
          </tr></table>
        </td></tr>
        {{% endif %}}
''')


def boxed(text):
    return f'''        <tr><td style="padding:26px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{PANEL};border:1px solid #5b4e36;border-radius:14px;">
            <tr><td style="padding:16px 20px;font-size:13px;line-height:1.55;color:{TEXT};">{text}</td></tr>
          </table>
        </td></tr>
'''


def help_grid():
    def cell(href, label):
        return f'<td width="50%" style="padding:7px 0;"><a href="{href}" style="font-size:13px;color:#ffffff;text-decoration:none;">{label}</a></td>'
    return divider() + section_title('Need help?', '22px 32px 6px') + f'''        <tr><td style="padding:0 32px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>{cell(f'{SITE}/members', 'Members area')}{cell(f'{SITE}/refunds', '14-day guarantee')}</tr>
            <tr>{cell(f'{SITE}/license', 'License')}{cell('mailto:support@vesprowallpapers.com', 'Contact us')}</tr>
          </table>
        </td></tr>
'''


def footer(extra):
    links = ' &nbsp;·&nbsp; '.join(
        f'<a href="{h}" style="color:{TEXT};text-decoration:none;">{t}</a>' for h, t in [
            (f'{SITE}/wallpapers', 'Collections'), (f'{SITE}/collections/complete', 'Editions'),
            (f'{SITE}/free-4k-wallpapers', 'Free wallpapers'), ('https://www.instagram.com/vesprowallpapers.co/', 'Instagram')])
    return divider('28px 32px 0') + f'''        <tr><td align="center" style="padding:22px 32px 34px;">
          <a href="{SITE}" style="text-decoration:none;"><img src="{ART}/vespro.png" width="120" alt="VESPRO" style="display:block;border:0;margin:0 auto 16px;font-size:16px;color:#ffffff;" /></a>
          <p style="margin:0 0 16px;font-size:12px;line-height:1.6;">{links}</p>
          <p style="margin:0 0 6px;font-size:12px;line-height:1.6;color:{DIM};">{extra}</p>
          <p style="margin:0 0 6px;font-size:12px;line-height:1.6;color:{DIM};">Questions? Reply to this email or write to <a href="mailto:support@vesprowallpapers.com" style="color:{GOLD};">support@vesprowallpapers.com</a></p>
          <p style="margin:0;font-size:11px;line-height:1.6;color:#5f646b;">© VESPRO™ &nbsp;·&nbsp; {{% unsubscribe 'Unsubscribe' %}}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
'''


GREETING = 'Hi{% if event.FirstName %}, {{ event.FirstName }}{% endif %}!'
TEXT_RECS = ('{% if event.Recommendations %}You might also like\n'
             '{% for r in event.Recommendations %}VESPRO™ {{ r.Collection|safe }}: {{ r.Price }} ({{ r.Note|safe }})\n{{ r.URL|safe }}\n{% endfor %}\n{% endif %}')
TEXT_SETUP = ('Set it in 30 seconds\nMac: System Settings, Wallpaper, Add Photo, then pick the painting.\n'
              'Windows: right-click the file and choose Set as desktop background.\n'
              'iPhone: open your members area, tap the painting, hold it and Save to Photos, then Share, Use as Wallpaper.\n\n')
TEXT_FOOT = ('Need help? Members area: ' + SITE + '/members · 14-day guarantee: ' + SITE + '/refunds\n'
             'Questions? Reply to this email or write to support@vesprowallpapers.com\n\n{% unsubscribe %}')

EMAILS = {
    'order-delivery': {
        'meta': 'Klaviyo: fluxo Order delivery (gatilho Placed Order, origem API). Assunto: Your VESPRO™ members area is open',
        'html': head('Your VESPRO™ members area is open', 'Everything you bought is inside, ready to download.')
        + LOGO + topbar('Order {{ event.OrderNumber }}', '{{ event.OrderDate }}')
        + hero('Order confirmed', GREETING, 'Thank you for your order. Your members area is open, with a download button on every painting. Come back anytime and sign in with this email address, no password needed.')
        + note('Instant delivery · Full resolution · Yours to keep')
        + items(with_price=True)
        + divider() + section_title('Order details', '22px 32px 4px')
        + rows([('Order number', '{{ event.OrderNumber }}', None), ('Order date', '{{ event.OrderDate }}', None), ('Delivery', 'Instant, in your members area', None)])
        + divider('16px 32px 0')
        + rows([('Subtotal', '{{ event.Subtotal }}', 'event.Subtotal'), ('Discount', '-{{ event.Discount }}', 'event.Discount'),
                ('Tax', '{{ event.Tax }}', 'event.Tax'), ('Total paid', '{{ event.Total }}', None)], bold_last=True)
        + divider() + setup()
        + recommendations()
        + boxed('Not what you expected? Reply within 14 days and we refund you in full. A real person reads every reply, usually within one working day.')
        + help_grid()
        + footer(f'Personal use license. Lost this email? Open your members area with this address at <a href="{SITE}/members" style="color:{GOLD};">vesprowallpapers.com/members</a>'),
        'text': (GREETING + '\n\nOrder confirmed: {{ event.OrderNumber }} · {{ event.OrderDate }}\n'
                 'Thank you for your order. Your members area is open, with a download button on every painting. Come back anytime and sign in with this email address, no password needed.\n\n'
                 '{% for item in event.Items %}{{ item.ProductName|safe }}{% if item.Price %} · {{ item.Price }}{% endif %}\n'
                 'Open and download: {{ item.DownloadLink|safe }}\n\n{% endfor %}Total paid: {{ event.Total }}\n\n'
                 + TEXT_SETUP + TEXT_RECS
                 + 'Not what you expected? Reply within 14 days and we refund you in full.\n\n' + TEXT_FOOT),
    },
    'download-links-resend': {
        'meta': 'Klaviyo: fluxo Download links resend (gatilho Requested Download Links, origem API). Assunto: Your VESPRO™ download links',
        'html': head('Your VESPRO™ download links', 'Everything you bought, in one place.')
        + LOGO + topbar('Your downloads', 'VESPRO™')
        + hero('Your downloads', 'Here are your <em style="color:#d9b878;">links</em>.', 'You asked for your download links again, so here is everything you have bought from VESPRO™. Each button opens your members area, with a download button on every painting.')
        + items(with_price=False)
        + divider() + setup()
        + recommendations('Complete your collection')
        + boxed('Did not ask for this? You can ignore this email: download links only go to the address used at checkout. Need help? Just reply, a real person answers.')
        + help_grid()
        + footer(f'Personal use license. You can open your members area anytime at <a href="{SITE}/members" style="color:{GOLD};">vesprowallpapers.com/members</a>'),
        'text': ('Here are your links.\n\nYou asked for your download links again, so here is everything you have bought from VESPRO™. '
                 'Each link opens your members area, with a download button on every painting.\n\n'
                 '{% for item in event.Items %}{{ item.ProductName|safe }}\nOpen and download: {{ item.DownloadLink|safe }}\n\n{% endfor %}'
                 + TEXT_SETUP + TEXT_RECS
                 + 'Did not ask for this? You can ignore this email: download links only go to the address used at checkout.\n\n' + TEXT_FOOT),
    },
    'free-pack': {
        'meta': 'Klaviyo: fluxo Free pack delivery (site) (gatilho Requested Free Pack, origem API). Assunto: Your 12 free wallpapers are open',
        'html': head('Your 12 free wallpapers are open', 'Come back anytime with your email. No password.')
        + LOGO + topbar('VESPRO™ First Strokes', '12 free wallpapers')
        + hero('VESPRO™ First Strokes', 'Your 12 free wallpapers are <em style="color:#d9b878;">open</em>', 'They are waiting in your members area, sized for your laptop and your phone, with a download button on every painting. Come back anytime and sign in with this email address, no password needed.')
        + note('Full resolution · Desktop and phone versions')
        + f'''        <tr><td style="padding:20px 32px 0;">
          <a href="{{{{ event.DownloadLink }}}}"><img src="{{{{ event.ImageURL|default:'{SITE}/img/email/free.jpg' }}}}" width="536" alt="Four of the twelve free VESPRO paintings" style="display:block;width:100%;height:auto;border:0;border-radius:10px;" /></a>
        </td></tr>
        <tr><td align="center" style="padding:22px 32px 0;">{button('{{ event.DownloadLink }}', 'Open my 12 wallpapers')}</td></tr>
'''
        + divider() + setup()
        + recommendations('Want the rest?')
        + boxed('Quick question: which screen are you dressing up, Mac, Windows or iPhone? Just reply to this email. A real person reads every message.')
        + help_grid()
        + footer('Free for personal use. Thank you for being here.'),
        'text': ('Your 12 free wallpapers are open\n\nThey are waiting in your members area, sized for your laptop and your phone, with a download button on every painting. '
                 'Come back anytime and sign in with this email address, no password needed.\n\nOpen my 12 wallpapers: {{ event.DownloadLink|safe }}\n\n'
                 + TEXT_SETUP + TEXT_RECS
                 + 'Quick question: which screen are you dressing up, Mac, Windows or iPhone? Just reply to this email.\n\n' + TEXT_FOOT),
    },
}

# Sequência de boas-vindas (gatilho: entrou na lista VESPRO™ Newsletter). Quem entra pode ter vindo do pack grátis, do rodapé
# ou do carrinho, então o texto não supõe que a pessoa pegou o pack. Sem evento: nada de {{ event.* }} aqui.
# Preços e contagens abaixo são fixos no texto: conferir com api/_lib/products.js quando mudarem.
def utm(path, n):
    return f'{SITE}{path}?utm_source=klaviyo&utm_medium=email&utm_campaign=welcome&utm_content=email-{n}'


def picture(href, name, alt):
    return f'''        <tr><td style="padding:20px 32px 0;">
          <a href="{href}"><img src="{SITE}/img/email/{name}.jpg" width="536" alt="{alt}" style="display:block;width:100%;height:auto;border:0;border-radius:10px;" /></a>
        </td></tr>
'''


def cta(href, label):
    return f'''        <tr><td align="center" style="padding:22px 32px 0;">{button(href, label)}</td></tr>
'''


def passage(title, body):
    return section_title(title, '24px 32px 6px') + f'''        <tr><td style="padding:0 32px;">
          <p style="margin:0;font-size:14px;line-height:1.65;color:{TEXT};">{body}</p>
        </td></tr>
'''


def checklist(lines):
    rows_ = ''.join(f'<p style="margin:0 0 8px;font-size:14px;line-height:1.55;color:{TEXT};"><span style="color:{GOLD};">&#10003;</span>&nbsp; {l}</p>' for l in lines)
    return f'''        <tr><td style="padding:20px 32px 0;">{rows_}</td></tr>
'''


def collections(cards, n):
    """Coleções em duas colunas: capa, nome, frase curta e preço."""
    def card(c):
        href = utm(c['path'], n)
        return f'''<td width="50%" valign="top" style="padding:0 5px 22px;">
                <a href="{href}"><img src="{SITE}/img/email/{c['img']}.jpg" width="258" alt="" style="display:block;width:100%;height:auto;border:0;border-radius:8px;" /></a>
                <p style="margin:10px 0 3px;font-size:14px;line-height:1.3;color:#ffffff;font-weight:600;">{c['name']}</p>
                <p style="margin:0 0 6px;font-size:12px;line-height:1.45;color:{MUTED};">{c['note']}</p>
                <p style="margin:0 0 8px;font-size:13px;color:{GOLD};font-weight:700;">{c['price']}</p>
                <a href="{href}" style="font-size:12px;font-weight:700;color:#ffffff;text-decoration:underline;">See collection &rsaquo;</a>
              </td>'''
    trs = ''.join('<tr>' + ''.join(card(c) for c in cards[i:i + 2]) + '</tr>' for i in range(0, len(cards), 2))
    return f'''        <tr><td style="padding:16px 27px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">{trs}</table>
        </td></tr>
'''


FOLLOW = (f'Instagram <a href="https://www.instagram.com/vesprowallpapers.co/" style="color:{GOLD};">@vesprowallpapers.co</a> &nbsp;·&nbsp; '
          f'TikTok <a href="https://www.tiktok.com/@vesprowallpapers" style="color:{GOLD};">@vesprowallpapers</a> &nbsp;·&nbsp; '
          f'<a href="https://www.facebook.com/profile.php?id=61595295119122" style="color:{GOLD};">Facebook</a>')
TEXT_FOLLOW = ('Follow along\nInstagram @vesprowallpapers.co: https://www.instagram.com/vesprowallpapers.co/\n'
               'TikTok @vesprowallpapers: https://www.tiktok.com/@vesprowallpapers\n'
               'Facebook: https://www.facebook.com/profile.php?id=61595295119122\n\n')
TEXT_END = 'Questions? Reply to this email or write to support@vesprowallpapers.com\n\n{% unsubscribe %}'
LIST_NOTE = 'You are receiving this because you asked for one new free painting every month and first looks at new editions.'
FREE_AREA = f'{SITE}/members?free=1'
BUYER_NOTE = 'You are receiving this because you bought from VESPRO™.'

CARDS = [
    {'img': 'shadows', 'path': '/collections/shadows', 'name': 'VESPRO™ Shadows', 'note': 'Reworked in black and white, for dark mode and minimal setups.', 'price': '$4.99'},
    {'img': 'cars', 'path': '/wallpapers/cars', 'name': 'VESPRO™ Grand Touring', 'note': 'Sports cars, classics and the wild things riding in them.', 'price': '$2.49'},
    {'img': 'ocean', 'path': '/wallpapers/ocean', 'name': 'VESPRO™ Tides &amp; Tempests', 'note': 'Giant waves, tall ships and open water.', 'price': '$2.49'},
    {'img': 'cities', 'path': '/wallpapers/cities', 'name': 'VESPRO™ Metropolis', 'note': 'Rainy streets, old-world avenues and skyline nights.', 'price': '$2.49'},
]

EMAILS.update({
    'welcome-1': {
        'meta': 'Klaviyo: fluxo Welcome (gatilho entrou na lista VESPRO™ Newsletter), e-mail 1, dia 2. Assunto: Which one made it to your screen?',
        'html': head('Which one made it to your screen?', 'Send us a photo. We read every one.')
        + LOGO + topbar('Your 12 paintings', 'VESPRO™')
        + hero('First Strokes', 'Which one made it to <em style="color:#d9b878;">your screen?</em>',
               'Your 12 free paintings are in your members area. We are curious which one won.')
        + picture(FREE_AREA, 'free', 'Four of the twelve free VESPRO paintings')
        + passage('Show us', 'Take a photo of your screen and reply to this email. We read every one, and if you say yes, we share our favorites on Instagram.')
        + cta(FREE_AREA, 'Open my wallpapers')
        + divider() + setup()
        + boxed(f'<b style="color:#fff;">Follow along.</b> {FOLLOW}')
        + footer(LIST_NOTE),
        'text': ('Which one made it to your screen?\n\nYour 12 free paintings are in your members area. We are curious which one won.\n\n'
                 'Take a photo of your screen and reply to this email. We read every one, and if you say yes, we share our favorites on Instagram.\n\n'
                 f'Open my wallpapers: {FREE_AREA}\n\n' + TEXT_SETUP + TEXT_FOLLOW + LIST_NOTE + '\n' + TEXT_END),
    },
    'welcome-2': {
        'meta': 'Klaviyo: fluxo Welcome, e-mail 2, dia 4. Assunto: Before you buy anything from us',
        'html': head('Before you buy anything from us', 'Four things worth knowing about VESPRO™.')
        + LOGO + topbar('How we work', 'VESPRO™')
        + hero('How we work', 'Before you buy <em style="color:#d9b878;">anything</em> from us',
               'You found us on the internet, and it is smart to be careful with a shop you just met. So here is how we work.')
        + passage('You try it first', 'Your 12 free paintings are the full files, the same quality we sell. If they look good on your screen, so will the rest.')
        + passage('You pay once', 'No subscription and no hidden charges. Your payment is handled by Stripe, and your paintings open in your members area right after checkout.')
        + passage('You have 14 days', 'Not what you expected, or you changed your mind? Write to us and we refund you in full.')
        + passage('A real person answers', 'Reply to this email with any question. It goes to our inbox, not to a robot.')
        + cta(utm('/wallpapers', 2), 'See the collections')
        + help_grid()
        + footer(LIST_NOTE),
        'text': ('Before you buy anything from us\n\nYou found us on the internet, and it is smart to be careful with a shop you just met. So here is how we work.\n\n'
                 'You try it first\nYour 12 free paintings are the full files, the same quality we sell. If they look good on your screen, so will the rest.\n\n'
                 'You pay once\nNo subscription and no hidden charges. Your payment is handled by Stripe, and your paintings open in your members area right after checkout.\n\n'
                 'You have 14 days\nNot what you expected, or you changed your mind? Write to us and we refund you in full.\n\n'
                 'A real person answers\nReply to this email with any question. It goes to our inbox, not to a robot.\n\n'
                 f'See the collections: {utm("/wallpapers", 2)}\n\n' + LIST_NOTE + '\n' + TEXT_END),
    },
    'welcome-3': {
        'meta': 'Klaviyo: fluxo Welcome, e-mail 3, dia 7. Assunto: Pick a mood for your screen',
        'html': head('Pick a mood for your screen', 'Dark mode, sports cars, open sea or city nights.')
        + LOGO + topbar('Pick a mood', 'VESPRO™')
        + hero('Our collections', 'Pick a <em style="color:#d9b878;">mood</em> for your screen',
               'We release our work the way printmakers do, in editions. Each one has a name, a theme and a mood. Here are four places to start. The one you pick opens in the members area you already know.')
        + collections(CARDS, 3)
        + cta(utm('/wallpapers', 3), 'See every collection')
        + divider() + setup()
        + help_grid()
        + footer(LIST_NOTE),
        'text': ('Pick a mood for your screen\n\nWe release our work the way printmakers do, in editions. Each one has a name, a theme and a mood. Here are four places to start. The one you pick opens in the members area you already know.\n\n'
                 + ''.join(f"{c['name'].replace('&amp;', '&')}: {c['price']}\n{c['note']}\n{utm(c['path'], 3)}\n\n" for c in CARDS)
                 + f'See every collection: {utm("/wallpapers", 3)}\n\n' + TEXT_SETUP
                 + LIST_NOTE + '\n' + TEXT_END),
    },
    'welcome-4': {
        'meta': 'Klaviyo: fluxo Welcome, e-mail 4, dia 10. Assunto: Every painting we have made, one price',
        'html': head('Every painting we have made, one price', '150+ wallpapers, plus every new edition. Pay once.')
        + LOGO + topbar('VESPRO™ Editions', '$19.99')
        + hero('VESPRO™ Editions', 'Every painting. <em style="color:#d9b878;">One price.</em>',
               'If you could not pick just one mood, this is the easy answer: every painting we have made, 150+ so far, plus every edition we release from now on.')
        + picture(utm('/collections/complete', 4), 'complete', 'Four paintings from the VESPRO Editions collection')
        + checklist(['All 9 collections plus exclusive paintings you will not find in any collection',
                     'Every new edition added at no extra cost, in your members area',
                     'Every painting in 4K (3840 x 2160)',
                     'Pay once and keep the files for life. No subscription',
                     '14-day money-back guarantee'])
        + f'''        <tr><td align="center" style="padding:14px 32px 0;">
          <p style="margin:0;font-size:30px;font-weight:600;letter-spacing:-0.02em;color:#ffffff;">$19.99</p>
          <p style="margin:4px 0 0;font-size:12px;color:{MUTED};">The 9 collections cost $31.91 bought one by one</p>
        </td></tr>
'''
        + cta(utm('/collections/complete', 4), 'See VESPRO™ Editions')
        + boxed('Not sure yet? Reply to this email with your screen and the kind of paintings you like, and a real person will point you to the right collection.')
        + help_grid()
        + footer(LIST_NOTE),
        'text': ('Every painting. One price.\n\nIf you could not pick just one mood, this is the easy answer: every painting we have made, 150+ so far, plus every edition we release from now on.\n\n'
                 '- All 9 collections plus exclusive paintings you will not find in any collection\n'
                 '- Every new edition added at no extra cost, in your members area\n'
                 '- Every painting in 4K (3840 x 2160)\n'
                 '- Pay once and keep the files for life. No subscription\n'
                 '- 14-day money-back guarantee\n\n'
                 '$19.99 (the 9 collections cost $31.91 bought one by one)\n'
                 f'See VESPRO™ Editions: {utm("/collections/complete", 4)}\n\n'
                 'Not sure yet? Reply to this email with your screen and the kind of paintings you like, and a real person will point you to the right collection.\n\n'
                 + LIST_NOTE + '\n' + TEXT_END),
    },
})

# Carrinho abandonado (gatilho: Started Checkout, origem API). O evento traz Items[] com ProductID, ProductName e Price, e
# CartURL (/wallpapers?cart=...), que reabre o carrinho no site; somar ",complete" dá o preço de carrinho do Editions ($14.99).
def cart_utm(n):
    return f'&utm_source=klaviyo&utm_medium=email&utm_campaign=cart&utm_content=email-{n}'


def cart_lines():
    return f'''        <tr><td style="padding:18px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            {{% for item in event.Items %}}
            <tr><td style="padding:14px 0;{{% if not forloop.last %}}border-bottom:1px solid {LINE};{{% endif %}}">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
                <td width="136" valign="top"><a href="{{{{ event.CartURL }}}}{cart_utm(1)}"><img src="{SITE}/img/email/{{{{ item.ProductID }}}}.jpg" width="136" alt="" style="display:block;width:136px;height:auto;border:0;border-radius:8px;" /></a></td>
                <td valign="middle" style="padding-left:16px;">
                  <p style="margin:0 0 6px;font-size:15px;line-height:1.35;color:#ffffff;font-weight:600;">{{{{ item.ProductName }}}}</p>
                  <p style="margin:0;font-size:14px;color:{GOLD};font-weight:700;">${{{{ item.Price|floatformat:2 }}}}</p>
                </td>
              </tr></table>
            </td></tr>
            {{% endfor %}}
          </table>
        </td></tr>
'''


CART_NOTE = 'You are receiving this because you asked for a reminder if you did not finish checkout.'

EMAILS.update({
    'cart-1': {
        'meta': 'Klaviyo: fluxo Abandoned cart (gatilho Started Checkout, origem API), e-mail 1, 1 hora depois. Assunto: Your wallpapers are still waiting',
        'html': head('Your wallpapers are still waiting', 'Your paintings are saved. Pick up right where you left off.')
        + LOGO + topbar('Your cart', 'VESPRO™')
        + hero('Your cart', 'Still <em style="color:#d9b878;">thinking it over?</em>',
               'Your paintings are saved. One click opens your cart with everything still in it.')
        + cart_lines()
        + cta(f'{{{{ event.CartURL }}}}{cart_utm(1)}', 'Finish my order')
        + note('Instant download · One-time payment · 14-day money-back guarantee')
        + boxed('Something went wrong at checkout? Reply to this email and a real person will help you finish your order.')
        + footer(CART_NOTE),
        'text': ('Still thinking it over?\n\nYour paintings are saved. One click opens your cart with everything still in it.\n\n'
                 '{% for item in event.Items %}{{ item.ProductName|safe }}: ${{ item.Price|floatformat:2 }}\n{% endfor %}\n'
                 f'Finish my order: {{{{ event.CartURL|safe }}}}{cart_utm(1)}\n\n'
                 'Instant download. One-time payment. 14-day money-back guarantee.\n\n'
                 'Something went wrong at checkout? Reply to this email and a real person will help you finish your order.\n\n'
                 + CART_NOTE + '\n' + TEXT_END),
    },
    'cart-2': {
        'meta': 'Klaviyo: fluxo Abandoned cart, e-mail 2, 24 horas depois, só para quem não tinha o Editions no carrinho. Assunto: Every VESPRO™ painting for $14.99?',
        'html': head('Every VESPRO™ painting for $14.99?', 'Add VESPRO™ Editions to your cart and pay $14.99 instead of $19.99.')
        + LOGO + topbar('VESPRO™ Editions', 'Cart price $14.99')
        + hero('VESPRO™ Editions', 'Why pick one, when you can have <em style="color:#d9b878;">every painting?</em>',
               'Add VESPRO™ Editions to your cart and get every wallpaper we have made, 150+ and growing, plus every new edition, for $14.99 instead of $19.99.')
        + picture(f'{{{{ event.CartURL }}}},complete{cart_utm(2)}', 'complete', 'Four paintings from the VESPRO Editions collection')
        + checklist(['All 9 collections plus exclusive paintings you will not find in any collection',
                     'Every new edition added at no extra cost, in your members area',
                     'Pay once and keep the files for life. No subscription',
                     '14-day money-back guarantee'])
        + f'''        <tr><td align="center" style="padding:14px 32px 0;">
          <p style="margin:0;font-size:30px;font-weight:600;letter-spacing:-0.02em;color:#ffffff;">$14.99</p>
          <p style="margin:4px 0 0;font-size:12px;line-height:1.5;color:{MUTED};">Cart price, $19.99 everywhere else. It replaces the collections in your cart, so $14.99 is your total.</p>
        </td></tr>
'''
        + cta(f'{{{{ event.CartURL }}}},complete{cart_utm(2)}', 'Get everything for $14.99')
        + f'''        <tr><td align="center" style="padding:14px 32px 0;">{button(f'{{{{ event.CartURL }}}}{cart_utm(2)}', 'Finish my original order', solid=False, small=True)}</td></tr>
'''
        + footer(CART_NOTE),
        'text': ('Why pick one, when you can have every painting?\n\n'
                 'Add VESPRO™ Editions to your cart and get every wallpaper we have made, 150+ and growing, plus every new edition, for $14.99 instead of $19.99.\n\n'
                 '- All 9 collections plus exclusive paintings you will not find in any collection\n'
                 '- Every new edition added at no extra cost, in your members area\n'
                 '- Pay once and keep the files for life. No subscription\n'
                 '- 14-day money-back guarantee\n\n'
                 'Cart price, $19.99 everywhere else. It replaces the collections in your cart, so $14.99 is your total.\n\n'
                 f'Get everything for $14.99: {{{{ event.CartURL|safe }}}},complete{cart_utm(2)}\n'
                 f'Finish my original order: {{{{ event.CartURL|safe }}}}{cart_utm(2)}\n\n'
                 + CART_NOTE + '\n' + TEXT_END),
    },
})

# Depois da compra (gatilho: Placed Order, origem API). O 2 só para quem ainda não tem o Editions: aí o evento traz em
# Recommendations o Editions com o preço de upgrade (Price) e o link que já abate o que foi pago (URL).
EMAILS.update({
    'after-1': {
        'meta': 'Klaviyo: fluxo After purchase, e-mail 1, dia 3. Assunto: How does it look on your screen?',
        'html': head('How does it look on your screen?', 'Send us a photo, or tell us what is not right.')
        + LOGO + topbar('Order {{ event.OrderNumber }}', 'VESPRO™')
        + hero('Your paintings', 'How does it look on <em style="color:#d9b878;">your screen?</em>',
               'Your paintings have had a few days to settle in. Take a photo of your setup and reply to this email. If you say yes, we share our favorites on Instagram.')
        + cta(f'{SITE}/members', 'Open my members area')
        + boxed('<b style="color:#fff;">Something not right?</b> Tell us too. We help you fix it, or refund you in full within 14 days of your order.')
        + divider() + setup()
        + help_grid()
        + footer(BUYER_NOTE),
        'text': ('How does it look on your screen?\n\nYour paintings have had a few days to settle in. Take a photo of your setup and reply to this email. If you say yes, we share our favorites on Instagram.\n\n'
                 f'Open my members area: {SITE}/members\n\nSomething not right? Tell us too. We help you fix it, or refund you in full within 14 days of your order.\n\n'
                 + TEXT_SETUP + BUYER_NOTE + '\n' + TEXT_END),
    },
    'after-2': {
        'meta': 'Klaviyo: fluxo After purchase, e-mail 2, dia 7, só para quem não tem o Editions. Assunto: Your order is now a discount',
        'html': head('Your order is now a discount', 'What you paid counts towards every painting we have made.')
        + LOGO + topbar('VESPRO™ Editions', 'Your price {{ event.Recommendations.0.Price }}')
        + hero('VESPRO™ Editions', 'Your order is now <em style="color:#d9b878;">a discount</em>',
               'What you paid counts towards VESPRO™ Editions: every collection we have made, the exclusive paintings, and every new edition from now on.')
        + picture('{{ event.Recommendations.0.URL }}', 'complete', 'Four paintings from the VESPRO Editions collection')
        + f'''        <tr><td align="center" style="padding:18px 32px 0;">
          <p style="margin:0;font-size:30px;font-weight:600;letter-spacing:-0.02em;color:#ffffff;"><span style="font-size:18px;color:{DIM};text-decoration:line-through;">{{{{ event.Recommendations.0.WasPrice }}}}</span>&nbsp; {{{{ event.Recommendations.0.Price }}}}</p>
          <p style="margin:4px 0 0;font-size:12px;color:{MUTED};">One payment. No subscription. 14-day money-back guarantee.</p>
        </td></tr>
'''
        + cta('{{ event.Recommendations.0.URL }}', 'Complete my collection')
        + boxed('Happy with what you have? That is fine too. Your paintings stay in your members area, and the offer is there if you change your mind.')
        + help_grid()
        + footer(BUYER_NOTE),
        'text': ('Your order is now a discount\n\nWhat you paid counts towards VESPRO™ Editions: every collection we have made, the exclusive paintings, and every new edition from now on.\n\n'
                 'Your price: {{ event.Recommendations.0.Price }} instead of {{ event.Recommendations.0.WasPrice }}. One payment. No subscription. 14-day money-back guarantee.\n\n'
                 'Complete my collection: {{ event.Recommendations.0.URL|safe }}\n\n'
                 'Happy with what you have? That is fine too. Your paintings stay in your members area, and the offer is there if you change your mind.\n\n'
                 + BUYER_NOTE + '\n' + TEXT_END),
    },
})

for _e in EMAILS.values():
    _e['html'] = _e['html'].replace('<em style="color:#d9b878;">', EM)

os.makedirs(OUT, exist_ok=True)
for name, e in EMAILS.items():
    html = e['html'].replace('<!doctype html>\n', f'<!doctype html>\n<!-- {e["meta"]}\n     Gerado por scripts/emails.py: edite lá e rode de novo. -->\n', 1)
    for ext, body in (('html', html), ('txt', e['text'])):
        with open(os.path.join(OUT, f'{name}.{ext}'), 'w', encoding='utf-8', newline='\n') as f:
            f.write(body)
    print(name, len(html), 'bytes')
