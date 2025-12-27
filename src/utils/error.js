export const handleError = (res, error) => {
    if (error instanceof Error && 'issues' in error) {
        // Zod error
        const errors = error.issues.map((i) => i.message);
        return res.status(400).json({
            message: errors,
        });
    }

    console.error(error);
    return res.status(500).json({
        message: 'Internal Server Error',
    });
};
