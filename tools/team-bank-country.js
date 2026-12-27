// country quizzes: lists of provinces/wilayat/governorates and genealogy look easy to the length heuristic but are not
const has = (o, re) => re.test(o.q);
module.exports = ({ famous, hard = /$^/ }) => ({
  force(o) {
    const a = String(o.o[o.c]), q = o.q;
    if (hard.test(q)) return 3;
    const unit = /ولاية|ولايات|محافظة|محافظات|مركز|مراكز|منطقة|مناطق|إمارة|إمارات|مدينة|مدن/;
    if (/(في أي (محافظة|منطقة|إمارة)|أي (ولاية|مدينة|مركز|حي)\S* (مما|من) |الولايات التالية|المدن التالية|لا تتبع|لا تنتمي|تتبع|تقع ضمن|داخل حدود|كم عدد (ولايات|مراكز|محافظات|مدن|أحياء)|عاصمة (محافظة|منطقة|إمارة)|العاصمة الإدارية)/.test(q) && unit.test(q)) {
      return famous.test(q + ' ' + a) ? 2 : 3;
    }
    const y = a.match(/(?<!d)(1[0-9]{3}|20[0-9]{2})(?!d)/);
    if (y && /(في أي (عام|سنة)|متى|تاريخ|منذ)/.test(q)) return ["1970", "2020"].includes(y[1]) ? 1 : 3;
    if (/^من هو والد|^ما اسم (السلطان|الملك) والد/.test(q)) return 2;
    return 0;
  }
});
