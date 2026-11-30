/*
 * /r/:jeton — lien court des SMS, vers la page « Gérer mon rendez-vous ».
 */
export default defineEventHandler((event) => {
    const token = getRouterParam(event, 'token') ?? '';
    if (!/^[A-Za-z0-9]{10,32}$/.test(token)) return sendRedirect(event, '/', 302);
    return sendRedirect(event, `/reservation/${token}`, 302);
});
