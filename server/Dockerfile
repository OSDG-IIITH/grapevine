FROM rust:alpine AS chef
WORKDIR /app
RUN apk add --no-cache musl-dev git
RUN cargo install cargo-chef

FROM chef AS planner
COPY . .
RUN cargo chef prepare --recipe-path recipe.json

FROM chef AS builder
COPY --from=planner /app/recipe.json recipe.json
RUN cargo chef cook --release --recipe-path recipe.json
COPY . .
ENV SQLX_OFFLINE=true
RUN cargo build --release --locked

FROM alpine:latest
RUN apk add --no-cache ca-certificates
WORKDIR /app
COPY --from=builder /app/target/release/server /app/grapevine
COPY --from=builder /app/target/release/seed /app/seed-db
COPY --from=builder /app/target/release/lists /app/seed-lists
COPY --from=builder /app/target/release/term /app/seed-term
COPY --from=builder /app/seed /app/seed
ENTRYPOINT ["/app/grapevine"]
