# شاشة QR والمصابيح

هذه نسخة static من الواجهة. الملف `app.js` يشغل وضعاً تجريبياً افتراضياً، ثم يمكن تحويله إلى الوضع الحقيقي بتغيير:

```js
demoMode: false,
stateUrl: "https://YOUR-DOMAIN.example/api/lights/state"
```

## شكل endpoint المطلوب

يجب أن يعيد endpoint استجابة JSON مثل:

```json
{
  "lights": [true, false, true, false, false, true],
  "updatedAt": "2026-12-09T12:00:00Z"
}
```

عدد الخانات في الواجهة 64. القيم `true` تشغل المصباح، والقيم `false` تطفئه.

## ربط Microsoft Forms

الرابط المرسل من Microsoft Forms هو رابط تحرير `DesignPageV2` ويحتوي على `FormId` و`Token`. لا تضعه في JavaScript ولا تنشره للزوار؛ استخدم رابط تعبئة عام منفصلاً من زر **Collect responses** في Microsoft Forms.

أنشئ Flow في Power Automate:

1. Trigger: **Microsoft Forms — When a new response is submitted**.
2. Action: **Get response details**.
3. احفظ التسجيل في SharePoint List أو Azure SQL أو خدمة API خاصة بك.
4. أنشئ أو حدّث حالة المصباح في مخزن البيانات.
5. اجعل `GET /api/lights/state` يقرأ الحالة ويعيد JSON للواجهة.

لا يمكن للـ browser استقبال webhook مباشرة. الـ webhook يصل إلى Power Automate أو backend، والواجهة تقرأ الحالة عبر API باستخدام polling أو WebSocket/SSE.

## حماية endpoint

- لا تضع أسرار Microsoft أو Client Secret داخل `app.js`.
- استخدم HTTPS.
- أضف CORS للنطاق المسموح فقط.
- اجعل endpoint القراءة يعيد حالة المصابيح فقط، لا أسماء أو أرقام هواتف المسجلين.
- إذا كان QR يحدد تسجيل شخص، اجعل الرمز random وغير قابل للتخمين، وتحقق من حالته في backend.

## التشغيل المحلي

شغّل خادماً ثابتاً من هذا المجلد، مثلاً:

```bash
python3 -m http.server 8080
```

ثم افتح:

```text
http://localhost:8080
```

مصدر التوثيق: [Microsoft Forms connector](https://learn.microsoft.com/en-us/connectors/microsoftforms/)
