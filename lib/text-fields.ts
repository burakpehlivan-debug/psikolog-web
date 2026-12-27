export const TEXT_GROUPS = [
  {
    title: 'Üst bölüm',
    fields: [
      { key: 'heroEyebrow', label: 'Küçük üst yazı', multiline: false, value: 'Klinik Psikolog · ONLINE Terapi' },
      { key: 'heroTitle', label: 'Büyük başlık', multiline: true, value: 'Değişim\nbazen *desteğe*\nihtiyaç duyar.', hint: 'Her satır ayrı görünür. *Yıldız* arasına aldığınız kelime italik olur.' },
      { key: 'heroText', label: 'Açıklama', multiline: true, value: 'Dikkat eksikliği ve hiperaktivite, depresyon, ayrılık kaygısı, sosyal fobi, yaygın kaygı, sınav kaygısı, travma sonrası stres ve takıntı alanlarında güvenli bir terapi ortamı oluşturmak için buradayım.' },
    ],
  },
  {
    title: 'Terapistini Tanı',
    fields: [
      { key: 'aboutEyebrow', label: 'Küçük üst yazı', multiline: false, value: 'Terapistini Tanı' },
      { key: 'aboutName', label: 'İsim', multiline: false, value: 'Hande Pehlivan' },
      { key: 'aboutBio', label: 'Tanıtım yazısı', multiline: true, value: 'Klinik Psikolog olarak DEHB, anksiyete, depresyon, sınav kaygısı, yeme bozuklukları ve travma alanlarında genç yetişkinler, çocuklar ve ergenlerle çalışıyorum. Bugüne kadar 3.500\'den fazla birebir seans gerçekleştirdim. Danışanlarımın kendilerini güvende ve anlaşılmış hissedebilecekleri bir terapi ortamı yaratmak önceliğim.\n\nGenç yetişkin ve ergenlerle Bilişsel Davranışçı Terapi (BDT), çocuklarla ise Deneyimsel Oyun Terapisi (DOT) çerçevesinde çalışıyorum.', hint: 'Paragrafları boş satırla ayırın.' },
      { key: 'aboutCredentials', label: 'Eğitim ve sertifikalar', multiline: true, value: 'Klinik Psikoloji Yüksek Lisans — Hasan Kalyoncu Üniversitesi\nBilişsel Davranışçı Terapi Uzmanlık Eğitimi\nWISC-IV Uygulayıcısı — Türk Psikologlar Derneği\nTürk Psikologlar Derneği Üyesi', hint: 'Her satıra bir madde.' },
      { key: 'aboutQuote', label: 'Fotoğraf üstündeki alıntı', multiline: true, value: 'Her davranışın ardında anlaşılmayı bekleyen bir hikaye vardır.' },
    ],
  },
  {
    title: 'Uzmanlık Alanları',
    fields: [
      { key: 'expertiseEyebrow', label: 'Küçük üst yazı', multiline: false, value: 'Uzmanlık Alanlarım' },
      { key: 'expertiseTitle', label: 'Başlık', multiline: false, value: 'Hangi Konularda Çalışıyorum?' },
    ],
  },
  {
    title: 'Uzmanlık kartı 1',
    fields: [
      { key: 'card1Title', label: 'Başlık', multiline: false, value: 'DEHB' },
      { key: 'card1Subtitle', label: 'Alt başlık', multiline: false, value: 'Dikkat Eksikliği & Hiperaktivite Bozukluğu' },
      { key: 'card1Text', label: 'Açıklama', multiline: true, value: 'Çocuk, ergen ve genç yetişkinlerde DEHB değerlendirmesi ve terapötik müdahale. Uzmanlık tezimin konusu olan bu alan, çalışmalarımın odak noktalarından biridir.' },
    ],
  },
  {
    title: 'Uzmanlık kartı 2',
    fields: [
      { key: 'card2Title', label: 'Başlık', multiline: false, value: 'Anksiyete, Depresyon & Travma' },
      { key: 'card2Text', label: 'Açıklama', multiline: true, value: 'Sınav kaygısı, sosyal fobi, panik bozukluk, OKB, yeme bozuklukları, depresyon ve travma alanlarında BDT temelli bireysel terapi.' },
    ],
  },
  {
    title: 'Uzmanlık kartı 3',
    fields: [
      { key: 'card3Title', label: 'Başlık', multiline: false, value: 'Çocuk & Ergen Psikolojisi' },
      { key: 'card3Text', label: 'Açıklama', multiline: true, value: 'Davranış sorunları, duygusal gelişim güçlükleri, kimlik gelişimi, akran ilişkileri ve ergenliğe özgü zorluklarda çocuk ve gençlerle çalışıyorum.' },
    ],
  },
  {
    title: 'Uzmanlık kartı 4',
    fields: [
      { key: 'card4Title', label: 'Başlık', multiline: false, value: 'Deneyimsel Oyun Terapisi' },
      { key: 'card4Text', label: 'Açıklama', multiline: true, value: 'Çocukların iç dünyalarını oyun aracılığıyla keşfetmelerine ve ifade etmelerine olanak tanıyan bütünleşik bir ekol. Yüz yüze seanslarla uygulanır.' },
    ],
  },
  {
    title: 'Uzmanlık kartı 5',
    fields: [
      { key: 'card5Title', label: 'Başlık', multiline: false, value: 'Yürütücü İşlevler' },
      { key: 'card5Text', label: 'Açıklama', multiline: true, value: 'Planlama, odaklanma, talimatları hatırlama ve çoklu görevleri yönetme gibi üst düzey bilişsel beceriler.' },
    ],
  },
  {
    title: 'Alt çağrı bandı',
    fields: [
      { key: 'ctaTitle', label: 'Başlık', multiline: false, value: 'Bir adım atmak yeter.' },
      { key: 'ctaText', label: 'Açıklama', multiline: true, value: 'Kendiniz için profesyonel destek almak istiyorsanız benimle iletişime geçmekten çekinmeyin.' },
    ],
  },
] as const

export type TextKey = (typeof TEXT_GROUPS)[number]['fields'][number]['key']
export type SiteTexts = Record<TextKey, string>

export const DEFAULT_TEXTS = Object.fromEntries(
  TEXT_GROUPS.flatMap(g => g.fields.map(f => [f.key, f.value]))
) as SiteTexts

// Boş ya da kaydedilmemiş alanlar varsayılan metne döner.
export function mergeTexts(saved: unknown): SiteTexts {
  const texts = { ...DEFAULT_TEXTS }
  if (saved && typeof saved === 'object') {
    for (const key of Object.keys(texts) as TextKey[]) {
      const value = (saved as Record<string, unknown>)[key]
      if (typeof value === 'string' && value.trim()) texts[key] = value
    }
  }
  return texts
}
