/*
 * Formularul HidroMap: textele, întrebările și adresa scriptului Google.
 * Tipuri de câmp: text, textarea, choice (o variantă), rating (1–5 stele + „Nu am folosit”).
 * showIf: câmpul apare doar dacă alt câmp are una dintre valorile date.
 */
var TIP_PROBLEMA = 'O problemă în aplicație';
var TIP_DATE = 'Date greșite despre o sursă de apă';
var TIP_PROPUNERE = 'O propunere de îmbunătățire';

window.FORM_CONFIG = {
  app: 'HidroMap',
  // Adresa „Aplicație web” din Google Apps Script (vezi README.md). Gol = mod de probă.
  endpoint: 'https://script.google.com/macros/s/AKfycbyw_Q14yPPdf_lDfiyEFbOkUdjAicOdx0yCaZjkxaotjufoEXd_gR5fHH1g2I2Unaah/exec',

  pageTitle: 'HidroMap · Sesizări și evaluare',
  kicker: 'Formular de feedback',
  title: 'HidroMap',
  subtitle: 'Surse de alimentare cu apă pentru intervenții. Semnalați o problemă sau evaluați aplicația.',
  heroImage: 'banner.svg',
  heroAlt: '',
  privacy: 'Răspunsurile ajung într-un tabel folosit doar pentru îmbunătățirea aplicației. ' +
    'Nu se salvează adresa IP. Pe acest dispozitiv se reține doar data ultimei evaluări trimise.',
  footer: 'HidroMap · Surse de alimentare cu apă',

  tabs: [
    {
      id: 'sesizare',
      label: 'Sesizare',
      hint: 'Problemă, date greșite sau idee',
      icon: 'sesizare',
      sheetName: 'Sesizări',
      title: 'Trimiteți o sesizare',
      intro: 'Ați găsit o eroare, date greșite despre o sursă de apă sau aveți o idee? Spuneți-ne aici. Durează aproximativ 2 minute.',
      notices: ['Numele și datele de contact sunt opționale.'],
      submitLabel: 'Trimite sesizarea',
      successMessage: 'Sesizarea a fost trimisă. Dacă aveți o poză cu ecranul, o puteți trimite la proiecteisupopa@gmail.com.',
      sections: [
        {
          title: 'Despre sesizare',
          fields: [
            { name: 'subunitate', type: 'text', label: 'Subunitatea / Garda', required: true, placeholder: 'de exemplu: Garda de intervenție …' },
            { name: 'tip', type: 'choice', label: 'Ce doriți să transmiteți?', required: true, options: [TIP_PROBLEMA, TIP_DATE, TIP_PROPUNERE] },
            {
              name: 'categorie_problema', type: 'choice', label: 'Ce fel de problemă este?', required: true,
              showIf: { field: 'tip', values: [TIP_PROBLEMA] },
              options: [
                'Aplicația nu pornește sau se închide singură',
                'Harta nu se încarcă sau îmi arată greșit locul în care sunt',
                'Nu pot adăuga sau modifica o sursă',
                'Modificările nu apar la colegi',
                'Altceva'
              ]
            },
            {
              name: 'categorie_propunere', type: 'choice', label: 'La ce se referă propunerea?', required: true,
              showIf: { field: 'tip', values: [TIP_PROPUNERE] },
              options: [
                'Harta',
                'Adăugarea sau modificarea surselor',
                'Lista și căutarea',
                'Centralizatorul pe localități și străzi',
                'Să fie mai ușor de folosit',
                'O funcție nouă',
                'Altceva'
              ]
            },
            {
              name: 'adresa', type: 'text', label: 'Unde se află sursa de apă? (localitate, stradă, număr)', required: true,
              showIf: { field: 'tip', values: [TIP_DATE] }
            },
            {
              name: 'descriere', type: 'textarea', label: 'Descrieți pe scurt', required: true,
              help: 'Ce ați apăsat, ce ați vrut să faceți și ce a apărut pe ecran. La o propunere: ce ar trebui să facă aplicația.'
            },
            {
              name: 'impact', type: 'choice', label: 'Cât de mult vă încurcă?', required: true,
              showIf: { field: 'tip', values: [TIP_PROBLEMA] },
              options: ['Puțin', 'Mă încetinește', 'Nu pot lucra deloc']
            }
          ]
        },
        {
          title: 'Opțional',
          description: 'Ne ajută să înțelegem problema mai repede.',
          fields: [
            { name: 'dispozitiv', type: 'text', label: 'Ce telefon sau tabletă folosiți?', help: 'Marca și modelul, de exemplu „Samsung A52”.' },
            { name: 'contact', type: 'text', label: 'Nume și telefon sau e-mail', help: 'Completați doar dacă vreți să vă contactăm. Lăsați gol pentru a rămâne anonim.' }
          ]
        }
      ]
    },
    {
      id: 'evaluare',
      label: 'Evaluare',
      hint: 'Cum vă ajută aplicația',
      icon: 'evaluare',
      sheetName: 'Evaluări',
      remember: true,
      title: 'Evaluați aplicația',
      intro: 'Spuneți-ne cum vă ajută aplicația în activitatea de zi cu zi. Durează aproximativ 3 minute.',
      notices: [
        'Evaluarea este anonimă: nu se cer numele sau e-mailul.',
        'La fiecare întrebare alegeți de la 1 la 5 stele (1 = foarte slab, 5 = foarte bine) sau „Nu am folosit”.'
      ],
      submitLabel: 'Trimite evaluarea',
      successMessage: 'Evaluarea a fost trimisă. Mulțumim că ne ajutați să îmbunătățim aplicația!',
      sections: [
        {
          title: 'Despre dumneavoastră',
          fields: [
            { name: 'subunitate', type: 'text', label: 'Subunitatea / Garda', required: true },
            {
              name: 'functie', type: 'choice', label: 'Ce funcție aveți?',
              options: ['Șef tură / ofițer de serviciu', 'Șef echipaj', 'Servant / conducător auto', 'Dispecer', 'Altă funcție']
            },
            {
              name: 'frecventa', type: 'choice', label: 'Cât de des folosiți aplicația?',
              options: ['Zilnic', 'Săptămânal', 'Lunar', 'Rar', 'Este prima dată']
            }
          ]
        },
        {
          title: 'Pornire',
          fields: [
            { name: 'instalare', type: 'rating', label: 'Aplicația a fost ușor de instalat și de pornit?' },
            { name: 'ghid', type: 'rating', label: 'Ghidul din aplicație (butonul „?”) este clar?' }
          ]
        },
        {
          title: 'Harta',
          fields: [
            { name: 'harta_viteza', type: 'rating', label: 'Harta se încarcă repede?' },
            { name: 'harta_marcaje', type: 'rating', label: 'Culorile și literele de pe marcaje se înțeleg ușor?' },
            { name: 'harta_locatie', type: 'rating', label: 'Butonul „Locație” găsește repede cea mai apropiată sursă?' }
          ]
        },
        {
          title: 'Datele',
          fields: [
            { name: 'date_pozitii', type: 'rating', label: 'Pozițiile surselor pe hartă sunt corecte?', naLabel: 'Nu știu' },
            { name: 'date_stare', type: 'rating', label: 'Starea surselor (funcțional / nefuncțional) este la zi?', naLabel: 'Nu știu' },
            { name: 'date_sincronizare', type: 'rating', label: 'Modificările făcute de mine apar și la colegi?', naLabel: 'Nu știu' }
          ]
        },
        {
          title: 'Lucrul cu sursele',
          fields: [
            { name: 'surse_adaugare', type: 'rating', label: 'Adăugarea sau modificarea unei surse este ușoară?' },
            { name: 'surse_lista', type: 'rating', label: 'Lista și căutarea vă ajută să găsiți repede o sursă?' },
            { name: 'surse_centralizator', type: 'rating', label: 'Centralizatorul pe localități și străzi este util?' }
          ]
        },
        {
          title: 'În teren',
          fields: [
            { name: 'teren_semnal', type: 'rating', label: 'Aplicația funcționează cu semnal slab sau fără internet?', naLabel: 'Nu știu' },
            { name: 'teren_util', type: 'rating', label: 'V-a ajutat la o intervenție sau la verificarea hidranților?' }
          ]
        },
        {
          title: 'Per ansamblu',
          fields: [
            { name: 'usurinta', type: 'rating', label: 'Aplicația este ușor de folosit în general?' },
            { name: 'recomandare', type: 'rating', label: 'Ați recomanda aplicația colegilor?' },
            { name: 'nota', type: 'rating', label: 'Ce notă generală dați aplicației?', required: true, naLabel: 'Nu pot aprecia' }
          ]
        },
        {
          title: 'Observațiile dumneavoastră',
          description: 'Toate sunt opționale. Scrieți liber.',
          fields: [
            { name: 'bine', type: 'textarea', label: 'Ce vă place cel mai mult?', rows: 3 },
            { name: 'rau', type: 'textarea', label: 'Ce nu merge sau ce vă încurcă?', rows: 3 },
            { name: 'adaugat', type: 'textarea', label: 'Ce ați adăuga în aplicație?', rows: 3 }
          ]
        }
      ]
    }
  ]
};
