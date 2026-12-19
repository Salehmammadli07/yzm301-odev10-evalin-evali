"""Hocanın botunu (evaluate_pr.py) her yönlendirici için çalıştırır, puanları kayit/form.json'a yazar.

Kullanım: python eval/form.py <repli-qa klonu>
Ödev 9 klasörü geçici bir yere kopyalanır ve src/router.js yerine kötü yönlendirici konur.
"""
import importlib.util, json, pathlib, shutil, sys, tempfile

klon = pathlib.Path(sys.argv[1])
kaynak = klon / "odev" / "9241478001-iha-rehberi"
spec = importlib.util.spec_from_file_location("bot", klon / ".github/scripts/evaluate_pr.py")
bot = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bot)

ADLAR = ["gerçek (Ödev 9)", "kahin", "rastgele", "hep-yedek", "tek-klip", "ezberci", "üretken", "oynak", "saf", "kırılgan"]
GEREKLI = ["SPEC.md", "README.md", ".env.example", "eval_report.md", "src", "api", "tests"]
puanlar = {}
for ad in ADLAR:
    with tempfile.TemporaryDirectory() as t:
        hedef = pathlib.Path(t) / kaynak.name
        hedef.mkdir()
        for g in GEREKLI:
            k = kaynak / g
            if k.is_dir():
                shutil.copytree(k, hedef / g)
            elif k.exists():
                shutil.copy(k, hedef / g)
        if ad != "gerçek (Ödev 9)":
            (hedef / "src/router.js").write_text(f"// {ad}\nexport const karar = () => null;\n", encoding="utf-8")
        puanlar[ad] = bot.evaluate_submission_dir(hedef)["score"]
cikti = pathlib.Path(__file__).parent.parent / "kayit/form.json"
cikti.write_text(json.dumps(puanlar, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
print(puanlar)
