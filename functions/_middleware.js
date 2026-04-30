export async function onRequest(context) {
    const { request, env, next } = context;
    const url = new URL(request.url);

    // 1. Obsługa panelu /admin
    if (url.pathname === "/admin") {
        const savedText = await env.OPAS_DB?.get("main_text") || "Tu pojawi się Twój tekst z bazy";
        return new Response(`
            <html>
                <body style="font-family:sans-serif; padding:50px;">
                    <h1>Panel Admina OPAS</h1>
                    <form method="POST" action="/admin/save">
                        <textarea name="content" style="width:100%; height:200px;">${savedText}</textarea><br><br>
                        <button type="submit">Zapisz zmiany</button>
                    </form>
                </body>
            </html>`, { headers: { "Content-Type": "text/html;charset=UTF-8" } });
    }

    // 2. Zapisywanie danych
    if (url.pathname === "/admin/save" && request.method === "POST") {
        const formData = await request.formData();
        const content = formData.get("content");
        await env.OPAS_DB.put("main_text", content);
        return Response.redirect(url.origin + "/admin", 303);
    }

    // 3. Podmiana tekstu na stronie głównej
    const response = await next();
    if (response.headers.get("Content-Type")?.includes("text/html")) {
        let html = await response.text();
        const dbText = await env.OPAS_DB?.get("main_text");
        if (dbText) {
            // Zamień tekst "NASZA_OFERTA" na to, co jest w bazie
            html = html.replace("NASZA_OFERTA", dbText);
        }
        return new Response(html, response);
    }

    return response;
}
