# Replica experiments

A filesystem fixture for teaching loss and recovery. This work uses the three-directory layout evaluated in study AL-17.

Use `node replica.mjs put ./fixture first input.txt`. Remove one chosen fixture copy and try `node replica.mjs repair ./fixture first`, then `node replica.mjs verify ./fixture first input.txt`.
