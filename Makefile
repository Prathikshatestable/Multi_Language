# One build and test entry point for all three apps.
# --ignore-scripts on the JavaScript install: the dolos parser's node-gyp build
# needs a toolchain no fixture test uses.
.PHONY: all build build-csharp build-javascript build-typescript \
        test test-csharp test-javascript test-typescript test-integration lint clean

all: build

build: build-csharp build-javascript build-typescript

build-csharp:
	cd apps/csharp && dotnet build OrderKit.sln -c Release

build-javascript:
	cd apps/javascript && npm ci --ignore-scripts

build-typescript:
	cd apps/typescript && npm ci && npm run build

test: test-csharp test-javascript test-typescript test-integration

test-csharp:
	cd apps/csharp && dotnet test OrderKit.sln -c Release

test-javascript:
	cd apps/javascript && npm test

test-typescript:
	cd apps/typescript && npm test

# Real REST chain: JS client -> TS gateway -> C# pricing host (needs Node 22.18+).
test-integration:
	dotnet build integration/csharp-pricing-host/PricingHost.csproj -c Release
	node --test integration/tests/*.test.mjs

lint:
	cd apps/javascript && npm run lint
	cd apps/typescript && npm run lint

clean:
	cd apps/csharp && dotnet clean OrderKit.sln
	cd apps/javascript && rm -rf node_modules coverage reports
	cd apps/typescript && rm -rf node_modules dist coverage coverage-nyc reports
