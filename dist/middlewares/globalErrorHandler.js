const globalErrorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || "Internal Server Error";
    const errors = Array.isArray(err.errors) ? err.errors : [];
    if (err.code === "23505") {
        statusCode = 409;
        message = "Email already exists";
    }
    else if (statusCode === 500 && err.code) {
        message = "Internal Server Error";
    }
    res.status(statusCode).json({
        success: false,
        message,
        errors,
    });
};
export default globalErrorHandler;
//# sourceMappingURL=globalErrorHandler.js.map