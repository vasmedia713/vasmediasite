from pathlib import Path
from string import Template

COPY = {
    'en': ('Language', 'Owner', 'Save Contact', 'Web design, logos & local SEO', 'Custom apps & automation', 'Wi-Fi, cabling & security cameras', 'See my work', 'Request a quote'),
    'es': ('Idioma', 'Propietario', 'Guardar contacto', 'Diseño web, logotipos y SEO local', 'Apps a medida y automatización', 'Wi-Fi, cableado y cámaras de seguridad', 'Ver mis proyectos', 'Pedir una cotización'),
    'vi': ('Ngôn ngữ', 'Chủ cơ sở', 'Lưu vào danh bạ', 'Thiết kế web, logo và SEO địa phương', 'Ứng dụng theo yêu cầu và tự động hóa', 'Wi-Fi, đi dây mạng và lắp camera', 'Xem dự án đã làm', 'Yêu cầu báo giá'),
}

def build_card(dist):
    template = Template(Path(__file__).with_name('card.template').read_text(encoding='utf-8-sig'))
    email = 'info@vasmedia.net'
    for lang, values in COPY.items():
        base = '' if lang == 'en' else '/' + lang
        page = template.substitute(lang=lang, base=base, email=email,
            **dict(zip('language role save web apps it work quote'.split(), values)))
        page = page.replace('<nav ', '<nav class="languages" ').replace(f'class="{lang}"', 'aria-current="page"')
        target = dist / base.lstrip('/') / 'jose' / 'index.html'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(page, encoding='utf-8')
    lines = [
        'BEGIN:VCARD', 'VERSION:3.0', 'N:Vasquez;Jose;;;', 'FN:Jose Vasquez',
        'ORG:Vasquez Digital', 'TITLE:Owner', 'TEL;TYPE=WORK,VOICE:+17133770841',
        'EMAIL;TYPE=INTERNET:' + email, 'URL:https://vasquezdigitalhtx.com/',
        r'NOTE:Houston Web Design & IT\nWebsites / Logos / Local SEO\n',
        r' Custom apps / Automation\nWi-Fi / Network cabling / Security cameras',
        'END:VCARD', ''
    ]
    (dist / 'jose' / 'Jose-Vasquez.vcf').write_bytes('\r\n'.join(lines).encode())
