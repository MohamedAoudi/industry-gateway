# رفع الإصدارات إلى Google Drive

الأدمن يختار PDF من جهازه ويضغط «حفظ» مباشرة، دون زر ربط أو تسجيل دخول Google في صفحة الإصدارات. مسؤول الموقع يجهز حساب التخزين المركزي مرة واحدة كما هو موضح أدناه. يُرفع الملف إلى حساب Drive المربوط، وتُحفظ وصلة العرض في `media_items.pdf`. لا يُحفظ PDF في `storage/app/public`؛ يستعمل Laravel ملف PHP المؤقت أثناء الرفع فقط. صورة الغلاف الصغيرة تُحفظ محلياً كالسابق.

## إعداد Google مرة واحدة

### إعداد مباشر من `.env` (بدون ربط عبر الموقع)

إذا كانت لديك بيانات OAuth وrefresh token صالح لحساب التخزين، ضعها هنا:

```dotenv
GOOGLE_CA_BUNDLE="C:/Program Files/Git/mingw64/etc/ssl/certs/ca-bundle.crt"

# Google Drive PDF storage
GOOGLE_DRIVE_CLIENT_ID=
GOOGLE_DRIVE_CLIENT_SECRET=
GOOGLE_DRIVE_REFRESH_TOKEN=
GOOGLE_DRIVE_FOLDER_ID=
```

املأ القيم الفعلية ثم نفّذ `php artisan config:clear`. يستعمل الرفع هذه القيم مباشرة، ولا يحتاج زر ربط أو سجل في جدول `google_drive_connections`. يجب أن يكون refresh token صادراً لنفس Client ID وClient Secret ومعه صلاحية Drive اللازمة. تُحفظ الأسرار في إعدادات الخادم ولا تُرسل إلى المتصفح.

`GOOGLE_CLIENT_ID` يبقى لإعداد تسجيل الدخول بواسطة Google. إعدادات `GOOGLE_DRIVE_*` لها الأولوية لتخزين PDF، و`GOOGLE_CA_BUNDLE` مشترك للتحقق من شهادة الاتصال. تبقى طريقة الربط القديمة متاحة اختيارياً إذا لم يُضبط `GOOGLE_DRIVE_REFRESH_TOKEN`.

### طريقة بديلة: استخراج التفويض عبر الموقع

1. فعّل Google Drive API في مشروع Google Cloud.
2. اضبط OAuth consent screen وأنشئ OAuth client من نوع Web application. أضف حساب الأدمن إلى Test users إذا كان التطبيق في وضع Testing. توكن الربط في وضع Testing قد تنتهي صلاحيته؛ اضبط حالة التطبيق المناسبة قبل الاعتماد عليه في الإنتاج.
3. أضف Authorized redirect URI مطابقاً تماماً لـ `GOOGLE_DRIVE_REDIRECT_URI`، مثلاً `http://localhost:8000/api/google-drive/callback` محلياً، أو `https://your-domain/api/google-drive/callback` في الإنتاج.
4. ضع القيم في `backend/.env` دون إضافتها إلى Git:

```dotenv
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_DRIVE_REDIRECT_URI=http://localhost:8000/api/google-drive/callback
FRONTEND_URL=http://localhost:5173
GOOGLE_DRIVE_FOLDER_ID=
```

اترك `GOOGLE_DRIVE_FOLDER_ID` فارغاً للرفع إلى My Drive في الحساب المربوط. إذا حددت مجلداً، يجب أن يكون الحساب قادراً على إضافة ملفات إليه وأن يكون المجلد متاحاً للتطبيق ضمن صلاحية `drive.file`. لا تعتمد على مجلد خاص موجود مسبقاً وغير ممنوح للتطبيق.

5. شغّل قاعدة البيانات ثم نفّذ من `backend`:

```powershell
php artisan migrate
php artisan config:clear
```

6. مسؤول الموقع ينفذ الأمر التالي من `backend`، ويفتح الرابط الناتج خلال عشر دقائق، ويختار حساب التخزين المركزي ويوافق على الصلاحيات. يمكن تحديد الأدمن باستخدام `--admin=ID`؛ افتراضياً يُستخدم أول أدمن فعّال. يجب تشغيل الـbackend لاستقبال callback:

```powershell
php artisan google-drive:connect
```

هذا إعداد مرة واحدة للتخزين المركزي. بعده جميع الأدمن يضيفون الإصدارات مباشرة من الموقع دون ربط حساباتهم الشخصية. وجود Client ID وClient Secret وحده لا يمنح صلاحية الرفع إلى حساب Drive؛ يلزم تفويض صاحب حساب التخزين مرة واحدة.

يُحفظ refresh token مشفراً في `google_drive_connections` باستخدام `APP_KEY`، ولا يُرسل للواجهة. يُطلب نطاق `drive.file` الخاص بملفات التطبيق. لا تغيّر `APP_KEY` بعد الربط دون إعادة ربط الحساب.

## السلوك والحدود

- صورة الغلاف اختيارية: صورة الأدمن لها الأولوية في الإدارة وعند الزوار. بدون صورة يُستخدم غلاف الصفحة الأولى المستخرج من PDF في المتصفح. يمكن إزالة الصورة من نموذج التعديل للرجوع للغلاف التلقائي. صور الغلاف تُحفظ في `storage`؛ PDF يبقى في Drive.

- الحد الأقصى للـPDF هو 20 MiB. اضبط `upload_max_filesize` و`post_max_size` وحد الرفع في خادم الويب بما يسمح بالملف والغلاف معاً.
- يمنح الموقع صلاحية القراءة لمن لديه الرابط تلقائياً حتى يتمكن الزوار من فتح PDF. يجب أن تسمح سياسة حساب Google بذلك. ملفات الإصدارات المسودة أيضاً تحصل على رابط قراءة؛ إخفاء الإصدار يحجب إدراجه في الموقع ولا يسحب صلاحية الرابط.
- إن فشل الرفع أو المشاركة، لا يُحفظ الإصدار الجديد ولا يُستبدل الإصدار القديم. إن فشلت المشاركة بعد اكتمال الرفع، يحاول الموقع حذف الملف الجديد من Drive.
- حذف إصدار من الموقع أو استبدال PDF لا يحذف النسخ السابقة من Drive؛ إدارتها تتم في الحساب المربوط. الملفات المحلية القديمة تبقى قابلة للعرض حتى استبدالها.
- لم تُجرَ تجربة على حساب حقيقي دون إعداد OAuth وربط حساب Google. الاختبارات تستعمل ردود Google وهمية، ولا ترفع ملفات حقيقية.

المراجع: [رفع الملفات](https://developers.google.com/workspace/drive/api/guides/manage-uploads)، [OAuth والوصول دون اتصال](https://developers.google.com/identity/protocols/oauth2/web-server#offline)، [صلاحيات مشاركة الملفات](https://developers.google.com/workspace/drive/api/reference/rest/v3/permissions/create).
