export function getPagination(query) {
    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 10);

    if (
        !Number.isSafeInteger(page) || page < 1 ||
        !Number.isSafeInteger(limit) || limit < 1 ||
        limit > 100
    ) {
        throw new Error("Invalid page or limit");
    }

    const skip = (page - 1) * limit;

    return { page, limit, skip };
}