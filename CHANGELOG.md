# Changelog

## [0.41.2](https://github.com/sanity-io/blueprints-node/compare/v0.41.1...v0.41.2) (2026-12-14)


### Bug Fixes

* **resolve:** configFile functions consider updatedAt ([#244](https://github.com/sanity-io/blueprints-node/issues/244)) ([20690d7](https://github.com/sanity-io/blueprints-node/commit/20690d7462a9694242729000a66648613c7c8cd9))

## [0.41.1](https://github.com/sanity-io/blueprints-node/compare/v0.41.0...v0.41.1) (2026-12-14)


### Bug Fixes

* **resolve:** no git boundary ([#242](https://github.com/sanity-io/blueprints-node/issues/242)) ([1f23bd2](https://github.com/sanity-io/blueprints-node/commit/1f23bd285cfd2eab2106259841e1e1760434e055))

## [0.41.0](https://github.com/sanity-io/blueprints-node/compare/v0.40.0...v0.41.0) (2026-12-14)


### Features

* **resolve:** `findBlueprintDirectory` and `writeStackConfigFile` ([#239](https://github.com/sanity-io/blueprints-node/issues/239)) ([9473714](https://github.com/sanity-io/blueprints-node/commit/9473714772f95b866e65de31d777f39b0894d654))

## [0.40.0](https://github.com/sanity-io/blueprints-node/compare/v0.39.0...v0.40.0) (2026-12-10)


### Features

* add `@sanity/blueprints/discovery` (alpha) for looking up deployed resources ([#238](https://github.com/sanity-io/blueprints-node/issues/238)) ([10d93dc](https://github.com/sanity-io/blueprints-node/commit/10d93dc48dc89139befd3c432b519cbac6749d4f))
* make defineFunction the unified entry point for classic functions ([#228](https://github.com/sanity-io/blueprints-node/issues/228)) ([2bc7a35](https://github.com/sanity-io/blueprints-node/commit/2bc7a3543a1d2b3747527d581c27c8688b9009c7))

## [0.39.0](https://github.com/sanity-io/blueprints-node/compare/v0.38.0...v0.39.0) (2026-12-04)


### Features

* add defineDashboard ([#213](https://github.com/sanity-io/blueprints-node/issues/213)) ([217de89](https://github.com/sanity-io/blueprints-node/commit/217de894caea08bc8c77be76e2f28975509660cc))


### Bug Fixes

* hide defineDashboard and repair its validation ([#234](https://github.com/sanity-io/blueprints-node/issues/234)) ([24ccf8b](https://github.com/sanity-io/blueprints-node/commit/24ccf8bd201431d8ccf5bd8a9dd9206c595c9080))

## [0.38.0](https://github.com/sanity-io/blueprints-node/compare/v0.37.0...v0.38.0) (2026-12-03)


### Features

* let Context MCP endpoint dataset sources take a dataset resource ([#230](https://github.com/sanity-io/blueprints-node/issues/230)) ([f666f23](https://github.com/sanity-io/blueprints-node/commit/f666f2334860e54f5f12a59bfa715308a2e49e16))
* **resolve:** add readDeployedStack and mergeDeployedStack ([#231](https://github.com/sanity-io/blueprints-node/issues/231)) ([d449c62](https://github.com/sanity-io/blueprints-node/commit/d449c62688b8aac6174ea9c222a336c142ba6cb2))

## [0.37.0](https://github.com/sanity-io/blueprints-node/compare/v0.36.0...v0.37.0) (2026-12-03)


### Features

* accept resources where options reference other resources ([#223](https://github.com/sanity-io/blueprints-node/issues/223)) ([455d7b8](https://github.com/sanity-io/blueprints-node/commit/455d7b839e2e3960a871790482d02c19c52d7338))

## [0.36.0](https://github.com/sanity-io/blueprints-node/compare/v0.35.0...v0.36.0) (2026-12-03)


### Features

* add `project` to roles and robot tokens ([#222](https://github.com/sanity-io/blueprints-node/issues/222)) ([b90a2c8](https://github.com/sanity-io/blueprints-node/commit/b90a2c8e0df07b05f08956b2d2889ec0e4e9b0c8))
* add referenceDataset helper function ([#209](https://github.com/sanity-io/blueprints-node/issues/209)) ([48229b9](https://github.com/sanity-io/blueprints-node/commit/48229b98118ce1b7c337563e4a2ceaf99d2648ca))
* reject duplicate names and references to missing resources ([#221](https://github.com/sanity-io/blueprints-node/issues/221)) ([139b8ab](https://github.com/sanity-io/blueprints-node/commit/139b8ab56ee5655968e926e1d50046fb445cc535))


### Bug Fixes

* **ci:** publish to npm with trusted publishing ([#215](https://github.com/sanity-io/blueprints-node/issues/215)) ([60d5e0d](https://github.com/sanity-io/blueprints-node/commit/60d5e0d06f51595dbf95c1d2518bd3ddb99b684e))
* keep validation errors with the resource they belong to ([#218](https://github.com/sanity-io/blueprints-node/issues/218)) ([735b3fc](https://github.com/sanity-io/blueprints-node/commit/735b3fcdd588614ada028ed1bbc2fd8fe205fdb7))
* leave build output out of the studio, app and Media Library config types ([#217](https://github.com/sanity-io/blueprints-node/issues/217)) ([5e7bb58](https://github.com/sanity-io/blueprints-node/commit/5e7bb58834345351ec3c2e39e06aa39389bdb18c))
* stop `defineDocumentWebhook` from changing the object it's given ([#219](https://github.com/sanity-io/blueprints-node/issues/219)) ([14ef308](https://github.com/sanity-io/blueprints-node/commit/14ef3084fc68ad2eafefb21eb9fcf3adef1d2b28))

## [0.35.0](https://github.com/sanity-io/blueprints-node/compare/v0.34.1...v0.35.0) (2026-11-25)


### Features

* accept any image as an application or studio icon ([#205](https://github.com/sanity-io/blueprints-node/issues/205)) ([a99cd2c](https://github.com/sanity-io/blueprints-node/commit/a99cd2c7057be1556f8e52330c60dfb538ade114))
* add a logo to defineProject ([#207](https://github.com/sanity-io/blueprints-node/issues/207)) ([b41113b](https://github.com/sanity-io/blueprints-node/commit/b41113ba0f8fa35d3867afd0c680e021b34f6f7e))
* update definer stages and docs ([#203](https://github.com/sanity-io/blueprints-node/issues/203)) ([feafc40](https://github.com/sanity-io/blueprints-node/commit/feafc40479b91cc64714166a25a8228f2d96687d))


### Bug Fixes

* add node 26 ([#208](https://github.com/sanity-io/blueprints-node/issues/208)) ([5239b2a](https://github.com/sanity-io/blueprints-node/commit/5239b2a122e50da2c3429b8f43532a9a8c719945))

## [0.34.1](https://github.com/sanity-io/blueprints-node/compare/v0.34.0...v0.34.1) (2026-11-09)


### Bug Fixes

* remove basePath from studio resource ([#201](https://github.com/sanity-io/blueprints-node/issues/201)) ([ae20e1a](https://github.com/sanity-io/blueprints-node/commit/ae20e1a5e8da7f1c2568fa7c4508c90a1d1cdc5e))

## [0.34.0](https://github.com/sanity-io/blueprints-node/compare/v0.33.0...v0.34.0) (2026-11-06)


### Features

* add version property to hold current sanity version ([#199](https://github.com/sanity-io/blueprints-node/issues/199)) ([8db752c](https://github.com/sanity-io/blueprints-node/commit/8db752c0e56da45f406b79439cd64620c17dcf73))

## [0.33.0](https://github.com/sanity-io/blueprints-node/compare/v0.32.1...v0.33.0) (2026-11-03)


### Features

* add defineAgent definer for sanity.agent resources ([#191](https://github.com/sanity-io/blueprints-node/issues/191)) ([71a256d](https://github.com/sanity-io/blueprints-node/commit/71a256d35a42a427d8caa78497faa45a3d1424f4))

## [0.32.1](https://github.com/sanity-io/blueprints-node/compare/v0.32.0...v0.32.1) (2026-11-02)


### Bug Fixes

* accept autoUpdates on application resources ([#195](https://github.com/sanity-io/blueprints-node/issues/195)) ([36cb8ab](https://github.com/sanity-io/blueprints-node/commit/36cb8ab2c9cbea81162026984c7a4be5043e0c85))

## [0.32.0](https://github.com/sanity-io/blueprints-node/compare/v0.31.0...v0.32.0) (2026-10-30)


### Features

* add workspaces to studio resource ([#190](https://github.com/sanity-io/blueprints-node/issues/190)) ([2e32417](https://github.com/sanity-io/blueprints-node/commit/2e3241794c47324f1b8719889e144d5615a3391d))
* the Context helpers are public ([#192](https://github.com/sanity-io/blueprints-node/issues/192)) ([2d12842](https://github.com/sanity-io/blueprints-node/commit/2d128422cd6a3844a8c2c8b616e8081e47e11f23))

## [0.31.0](https://github.com/sanity-io/blueprints-node/compare/v0.30.0...v0.31.0) (2026-10-28)


### Features

* add defineContextKnowledgeBase and defineContextMcpEndpoint ([#184](https://github.com/sanity-io/blueprints-node/issues/184)) ([24ceb5c](https://github.com/sanity-io/blueprints-node/commit/24ceb5cfac7f92d519818a10d30015b61c35e7f9))

## [0.30.0](https://github.com/sanity-io/blueprints-node/compare/v0.29.0...v0.30.0) (2026-10-26)


### Features

* definePermission and defineContentResource ([#179](https://github.com/sanity-io/blueprints-node/issues/179)) ([830e407](https://github.com/sanity-io/blueprints-node/commit/830e4076899b9d6650bd43291ddade321972eb07))

## [0.29.0](https://github.com/sanity-io/blueprints-node/compare/v0.28.0...v0.29.0) (2026-10-22)


### Features

* Update application/studio types to include mfManifest and schemaInputs ([#182](https://github.com/sanity-io/blueprints-node/issues/182)) ([d32006b](https://github.com/sanity-io/blueprints-node/commit/d32006b7c278525db905ef3a9917dd549f75cd1c))


### Bug Fixes

* align dependsOn validation with modified type ([#180](https://github.com/sanity-io/blueprints-node/issues/180)) ([5292573](https://github.com/sanity-io/blueprints-node/commit/5292573c9347af1a1a722b67492cbadad6478377))
* align dependsOn validation with modified type ([#180](https://github.com/sanity-io/blueprints-node/issues/180)) ([8fdfe21](https://github.com/sanity-io/blueprints-node/commit/8fdfe2120d8069c6de8d9033e8c4f9e3ca17b473))

## [0.28.0](https://github.com/sanity-io/blueprints-node/compare/v0.27.0...v0.28.0) (2026-09-29)


### Features

* **resolve:** export read util functions ([#178](https://github.com/sanity-io/blueprints-node/issues/178)) ([cf94c2d](https://github.com/sanity-io/blueprints-node/commit/cf94c2d727f12d7a4bff2e367fa40d433249d986))


### Bug Fixes

* Add debounce config to queue and durable ([#176](https://github.com/sanity-io/blueprints-node/issues/176)) ([5868056](https://github.com/sanity-io/blueprints-node/commit/5868056a32759fc2a5a87bce058b3740f865d90f))

## [0.27.0](https://github.com/sanity-io/blueprints-node/compare/v0.26.1...v0.27.0) (2026-09-21)


### Features

* **durables:** parse duration for better dx for users ([#172](https://github.com/sanity-io/blueprints-node/issues/172)) ([dfc03a7](https://github.com/sanity-io/blueprints-node/commit/dfc03a7472ed287847205af53dee3de65cff1c26))


### Bug Fixes

* add missing version prop to media library config ([#173](https://github.com/sanity-io/blueprints-node/issues/173)) ([e67f8c1](https://github.com/sanity-io/blueprints-node/commit/e67f8c153b78d95dbc20dd7f7d75ae4a2b16eb0e))

## [0.26.1](https://github.com/sanity-io/blueprints-node/compare/v0.26.0...v0.26.1) (2026-09-17)


### Bug Fixes

* **durable definer:** add the `durableTimeout` property  ([#164](https://github.com/sanity-io/blueprints-node/issues/164)) ([e5815b2](https://github.com/sanity-io/blueprints-node/commit/e5815b2e86d3bd306d9ef9866ca45804e7c5a6e1))
* remove extra letter from doc block ([#170](https://github.com/sanity-io/blueprints-node/issues/170)) ([304c904](https://github.com/sanity-io/blueprints-node/commit/304c9044f6710c007c5857d8edfd0aec00f3e3c9))

## [0.26.0](https://github.com/sanity-io/blueprints-node/compare/v0.24.0...v0.26.0) (2026-09-17)


### ⚠ BREAKING CHANGES

* add application root and contain view sources within it ([#160](https://github.com/sanity-io/blueprints-node/issues/160))

### Features

* add application root and contain view sources within it ([#160](https://github.com/sanity-io/blueprints-node/issues/160)) ([97493bc](https://github.com/sanity-io/blueprints-node/commit/97493bcdf68a3bfa4cc94d47d764eb6c9983bac1))
* add define* blueprint nodes for applications and singleton config ([#154](https://github.com/sanity-io/blueprints-node/issues/154)) ([b88bd8b](https://github.com/sanity-io/blueprints-node/commit/b88bd8bd832de67c9ab88231a07d176fabd380fe))
* declare media library config root and fields ([#161](https://github.com/sanity-io/blueprints-node/issues/161)) ([0c8f2e5](https://github.com/sanity-io/blueprints-node/commit/0c8f2e5e33b3f0db7446323afa095e019e6141bb))


### Bug Fixes

* allow at most one window view per application ([#159](https://github.com/sanity-io/blueprints-node/issues/159)) ([a437a73](https://github.com/sanity-io/blueprints-node/commit/a437a73a1320b4a7c77b23016ab7d49cbb64b965))


### Miscellaneous Chores

* release 0.26.0 ([#167](https://github.com/sanity-io/blueprints-node/issues/167)) ([740ce07](https://github.com/sanity-io/blueprints-node/commit/740ce07de86da27524751d06a57d4cd0935e99d5))

## [0.24.0](https://github.com/sanity-io/blueprints-node/compare/v0.23.6...v0.24.0) (2026-08-25)


### Features

* make robot token membership scope optional ([#152](https://github.com/sanity-io/blueprints-node/issues/152)) ([b2a0973](https://github.com/sanity-io/blueprints-node/commit/b2a09735b7d4c709be75a976a20bd199c28c26c2))

## [0.23.6](https://github.com/sanity-io/blueprints-node/compare/v0.23.5...v0.23.6) (2026-08-14)


### Bug Fixes

* restore default for dataset visibility ([#148](https://github.com/sanity-io/blueprints-node/issues/148)) ([06252e8](https://github.com/sanity-io/blueprints-node/commit/06252e84094b40f8676fefaf3dffc8e8a0e4a1b2))

## [0.23.5](https://github.com/sanity-io/blueprints-node/compare/v0.23.4...v0.23.5) (2026-08-13)


### Bug Fixes

* dataset visibility ([#146](https://github.com/sanity-io/blueprints-node/issues/146)) ([760e74b](https://github.com/sanity-io/blueprints-node/commit/760e74bac1c9a6efb7c453daebb2592abd668891))

## [0.23.4](https://github.com/sanity-io/blueprints-node/compare/v0.23.3...v0.23.4) (2026-08-12)


### Bug Fixes

* **defineStudio:** defaults pass validation ([#142](https://github.com/sanity-io/blueprints-node/issues/142)) ([d3a76c3](https://github.com/sanity-io/blueprints-node/commit/d3a76c3afa4cc1e1e0b4b558373d839c7b0fef4a))

## [0.23.3](https://github.com/sanity-io/blueprints-node/compare/v0.23.2...v0.23.3) (2026-08-11)


### Bug Fixes

* un-hide pubsub ([#143](https://github.com/sanity-io/blueprints-node/issues/143)) ([93c18ea](https://github.com/sanity-io/blueprints-node/commit/93c18ea1082f67c70691b09cd4c988988c491964))

## [0.23.2](https://github.com/sanity-io/blueprints-node/compare/v0.23.1...v0.23.2) (2026-08-05)


### Bug Fixes

* align studio type with updated model ([#140](https://github.com/sanity-io/blueprints-node/issues/140)) ([c7dc0e5](https://github.com/sanity-io/blueprints-node/commit/c7dc0e55eb891278ae54145b635cf9132701e434))
* rename event to pubsub ([#137](https://github.com/sanity-io/blueprints-node/issues/137)) ([a219427](https://github.com/sanity-io/blueprints-node/commit/a2194277b023ea17340112954eb14d550248b3f2))
* rename pipelines to durables, drop cron event source from queues/durables ([#141](https://github.com/sanity-io/blueprints-node/issues/141)) ([35e8359](https://github.com/sanity-io/blueprints-node/commit/35e8359ad137816cf623b3cd9ca5cfeee771f108))

## [0.23.1](https://github.com/sanity-io/blueprints-node/compare/v0.23.0...v0.23.1) (2026-07-27)


### Bug Fixes

* add queue props to output BlueprintQueueFunctionResource type ([#135](https://github.com/sanity-io/blueprints-node/issues/135)) ([d88b1c0](https://github.com/sanity-io/blueprints-node/commit/d88b1c0cb58dbfa42e1b9a0ec300ad772f5f3043))

## [0.23.0](https://github.com/sanity-io/blueprints-node/compare/v0.22.0...v0.23.0) (2026-07-20)


### Features

* add defineWorkflow definer ([#124](https://github.com/sanity-io/blueprints-node/issues/124)) ([3e6754a](https://github.com/sanity-io/blueprints-node/commit/3e6754ace15023fe22f71dd573d1725c0a5c4b34))
* add Studio resource ([#128](https://github.com/sanity-io/blueprints-node/issues/128)) ([032c88f](https://github.com/sanity-io/blueprints-node/commit/032c88fea54ace1a0b2ece77c8fe23d706b0079e))
* Add Vite config to studio resource ([#131](https://github.com/sanity-io/blueprints-node/issues/131)) ([482e5b6](https://github.com/sanity-io/blueprints-node/commit/482e5b6379191c7b01beb83581eca3eeab32b707))


### Bug Fixes

* Add missing jsdoc for BlueprintStudioConfig ([#130](https://github.com/sanity-io/blueprints-node/issues/130)) ([c17774d](https://github.com/sanity-io/blueprints-node/commit/c17774d39406be39bac813f915eeb11bb05e3434))
* Hide studio resource for now ([#129](https://github.com/sanity-io/blueprints-node/issues/129)) ([f9ed6ef](https://github.com/sanity-io/blueprints-node/commit/f9ed6efb40a78adb66ffaaaaad5649fbe3baa776))
* refactor define queue ([#126](https://github.com/sanity-io/blueprints-node/issues/126)) ([d6b1ce2](https://github.com/sanity-io/blueprints-node/commit/d6b1ce29223581fe1e055ea3c752377db1ae3908))
* update directory and namespace to pipeline ([#127](https://github.com/sanity-io/blueprints-node/issues/127)) ([80e0b42](https://github.com/sanity-io/blueprints-node/commit/80e0b42c9e10ff1eab3d69c32e56ef4b7e917c3c))
* Use github script to add comment ([#132](https://github.com/sanity-io/blueprints-node/issues/132)) ([0eece4a](https://github.com/sanity-io/blueprints-node/commit/0eece4a56f853c6f03e2f8dcd1048f8bc9135d60))

## [0.22.0](https://github.com/sanity-io/blueprints-node/compare/v0.21.0...v0.22.0) (2026-07-14)


### Features

* add workflows types ([#120](https://github.com/sanity-io/blueprints-node/issues/120)) ([1870b1c](https://github.com/sanity-io/blueprints-node/commit/1870b1cc32a0e4fdba97f4c27a9cb82d321e1ba0))

## [0.21.0](https://github.com/sanity-io/blueprints-node/compare/v0.20.2...v0.21.0) (2026-06-22)


### Features

* **cors:** disallow blanket wildcard origin with credentials ([#118](https://github.com/sanity-io/blueprints-node/issues/118)) ([dc20948](https://github.com/sanity-io/blueprints-node/commit/dc209482e837814e334a3a925e782e24c70f2a54))

## [0.20.2](https://github.com/sanity-io/blueprints-node/compare/v0.20.1...v0.20.2) (2026-06-10)


### Bug Fixes

* better type hinting ([#116](https://github.com/sanity-io/blueprints-node/issues/116)) ([9e802ae](https://github.com/sanity-io/blueprints-node/commit/9e802aefbe6e2f7452057d535ffdcbbd30b9723a))

## [0.20.1](https://github.com/sanity-io/blueprints-node/compare/v0.20.0...v0.20.1) (2026-06-05)


### Bug Fixes

* copy paste error ([#114](https://github.com/sanity-io/blueprints-node/issues/114)) ([a7c9601](https://github.com/sanity-io/blueprints-node/commit/a7c960164c851c4af0a268d034c0dac092a064a0))

## [0.20.0](https://github.com/sanity-io/blueprints-node/compare/v0.19.2...v0.20.0) (2026-06-04)


### Features

* add support for event functions ([#111](https://github.com/sanity-io/blueprints-node/issues/111)) ([170d423](https://github.com/sanity-io/blueprints-node/commit/170d423785e4a06b83ca2d8208b7f43334007e02))

## [0.19.2](https://github.com/sanity-io/blueprints-node/compare/v0.19.1...v0.19.2) (2026-06-04)


### Bug Fixes

* Allow references in event resource id ([#109](https://github.com/sanity-io/blueprints-node/issues/109)) ([bd03ffc](https://github.com/sanity-io/blueprints-node/commit/bd03ffc74db1e2c6b7c99a9b90e99d297bf8f0ac))

## [0.19.1](https://github.com/sanity-io/blueprints-node/compare/v0.19.0...v0.19.1) (2026-05-25)


### Bug Fixes

* Allow undefined function env ([#107](https://github.com/sanity-io/blueprints-node/issues/107)) ([db34612](https://github.com/sanity-io/blueprints-node/commit/db3461237c6c5ac6988e7d6332b3df4c9521c2e2))

## [0.19.0](https://github.com/sanity-io/blueprints-node/compare/v0.18.0...v0.19.0) (2026-05-21)


### Features

* Add validation for function env ([#106](https://github.com/sanity-io/blueprints-node/issues/106)) ([4e472f9](https://github.com/sanity-io/blueprints-node/commit/4e472f9d414076e0012259c6106949a6bb3cb604))


### Bug Fixes

* better cron validation messages ([#104](https://github.com/sanity-io/blueprints-node/issues/104)) ([1e33ed0](https://github.com/sanity-io/blueprints-node/commit/1e33ed03df0596a8edf8d084bd431195fb3f3e2c))

## [0.18.0](https://github.com/sanity-io/blueprints-node/compare/v0.17.1...v0.18.0) (2026-04-30)


### Features

* Defer validation errors until blueprint is defined ([#96](https://github.com/sanity-io/blueprints-node/issues/96)) ([8358e05](https://github.com/sanity-io/blueprints-node/commit/8358e0586367c0d6dfa4d87edd69377bd3c6eb72))

## [0.17.1](https://github.com/sanity-io/blueprints-node/compare/v0.17.0...v0.17.1) (2026-04-27)


### Bug Fixes

* release after github hiccup ([#101](https://github.com/sanity-io/blueprints-node/issues/101)) ([02013b7](https://github.com/sanity-io/blueprints-node/commit/02013b794237c84c091d1c08aa9f4fe3f7104831))

## [0.17.0](https://github.com/sanity-io/blueprints-node/compare/v0.16.0...v0.17.0) (2026-04-27)


### Features

* add support for queue functions ([#99](https://github.com/sanity-io/blueprints-node/issues/99)) ([d320909](https://github.com/sanity-io/blueprints-node/commit/d320909f285ba68015cb258939ffd324777fef15))

## [0.16.0](https://github.com/sanity-io/blueprints-node/compare/v0.15.2...v0.16.0) (2026-04-20)


### Features

* Scheduled Function timezone should provide timezone hints ([#97](https://github.com/sanity-io/blueprints-node/issues/97)) ([f66e7dc](https://github.com/sanity-io/blueprints-node/commit/f66e7dc3af38563704959c86d7a8fca901ff72e1))

## [0.15.2](https://github.com/sanity-io/blueprints-node/compare/v0.15.1...v0.15.2) (2026-04-13)


### Bug Fixes

* show sync-tag-invalidate functions in typedocs. ([#94](https://github.com/sanity-io/blueprints-node/issues/94)) ([e250238](https://github.com/sanity-io/blueprints-node/commit/e250238b47af66e59de1920ee8c6eb9c14f362d4))

## [0.15.1](https://github.com/sanity-io/blueprints-node/compare/v0.15.0...v0.15.1) (2026-04-10)


### Bug Fixes

* Ensure scheduled functions cannot be created in a project ([#89](https://github.com/sanity-io/blueprints-node/issues/89)) ([638c3c8](https://github.com/sanity-io/blueprints-node/commit/638c3c8674a732fd91b6ac11d2728b532da651f4))
* Prevent expression from being allowed in scheduled function event ([#91](https://github.com/sanity-io/blueprints-node/issues/91)) ([6f16e11](https://github.com/sanity-io/blueprints-node/commit/6f16e11548ca0fd9a64d121c47175e933fafa960))
* Update deps (except TypeScript) ([#92](https://github.com/sanity-io/blueprints-node/issues/92)) ([0c65aec](https://github.com/sanity-io/blueprints-node/commit/0c65aec104e5507374a693327725c312f4759f19))

## [0.15.0](https://github.com/sanity-io/blueprints-node/compare/v0.14.0...v0.15.0) (2026-03-30)


### Features

* add support for sync-tag-invalidate functions ([#86](https://github.com/sanity-io/blueprints-node/issues/86)) ([d5004bc](https://github.com/sanity-io/blueprints-node/commit/d5004bcc762e2e510554ff3d5aa03feda04ea880))

## [0.14.0](https://github.com/sanity-io/blueprints-node/compare/v0.13.1...v0.14.0) (2026-03-20)


### Features

* Support for dataset description ([#83](https://github.com/sanity-io/blueprints-node/issues/83)) ([e7c500e](https://github.com/sanity-io/blueprints-node/commit/e7c500e8f9a1022cce0a6e468cd3eca3ac0ee8ab))
* Support for references ([#82](https://github.com/sanity-io/blueprints-node/issues/82)) ([a6c73d1](https://github.com/sanity-io/blueprints-node/commit/a6c73d168b7842fea63e6a777317b80568ef2421))

## [0.13.1](https://github.com/sanity-io/blueprints-node/compare/v0.13.0...v0.13.1) (2026-03-05)


### Bug Fixes

* rename defineScheduleFunction to defineScheduledFunction ([#80](https://github.com/sanity-io/blueprints-node/issues/80)) ([eb54695](https://github.com/sanity-io/blueprints-node/commit/eb546953a3cea0775401777450b64c9b3ecb2b73))

## [0.13.0](https://github.com/sanity-io/blueprints-node/compare/v0.12.3...v0.13.0) (2026-03-05)


### Features

* Add project helper and validation ([#78](https://github.com/sanity-io/blueprints-node/issues/78)) ([78a6094](https://github.com/sanity-io/blueprints-node/commit/78a60947abd501244726f301cafbfafa3b4ad7eb))

## [0.12.3](https://github.com/sanity-io/blueprints-node/compare/v0.12.2...v0.12.3) (2026-03-04)


### Bug Fixes

* always return explicit cron format ([#76](https://github.com/sanity-io/blueprints-node/issues/76)) ([731d77d](https://github.com/sanity-io/blueprints-node/commit/731d77d975d9c87a85dba2b238f093ab2c0dcc98))

## [0.12.2](https://github.com/sanity-io/blueprints-node/compare/v0.12.1...v0.12.2) (2026-02-17)


### Bug Fixes

* Add detach type to project ownership type union ([#74](https://github.com/sanity-io/blueprints-node/issues/74)) ([9fe7a36](https://github.com/sanity-io/blueprints-node/commit/9fe7a36f125d52d5fde5485aab8c2795e824ada0))

## [0.12.1](https://github.com/sanity-io/blueprints-node/compare/v0.12.0...v0.12.1) (2026-02-12)


### Bug Fixes

* **validation:** references passthru, lifecycle.dependsOn allowed, cors origin values ([#71](https://github.com/sanity-io/blueprints-node/issues/71)) ([bad4495](https://github.com/sanity-io/blueprints-node/commit/bad44957123633e257229a189c699bbf42f90ee7))

## [0.12.0](https://github.com/sanity-io/blueprints-node/compare/v0.11.0...v0.12.0) (2026-02-09)


### Features

* Robot becomes RobotToken ([#66](https://github.com/sanity-io/blueprints-node/issues/66)) ([1ff5009](https://github.com/sanity-io/blueprints-node/commit/1ff500973e990aae96e2eea54cc86b57f2a7f94f))


### Bug Fixes

* **docs:** fixup and expand types for typedoc ([#68](https://github.com/sanity-io/blueprints-node/issues/68)) ([692dd50](https://github.com/sanity-io/blueprints-node/commit/692dd5037d5d438752c71a0c802ff5d249d18c58))

## [0.11.0](https://github.com/sanity-io/blueprints-node/compare/v0.10.0...v0.11.0) (2026-02-05)


### Features

* add support for natural language to defineScheduledFunction expression ([#56](https://github.com/sanity-io/blueprints-node/issues/56)) ([8c39eec](https://github.com/sanity-io/blueprints-node/commit/8c39eecefc57d8d2e85f014499f357d80376510a))
* expose runtime variable in functions ([#62](https://github.com/sanity-io/blueprints-node/issues/62)) ([58ae65f](https://github.com/sanity-io/blueprints-node/commit/58ae65f0ff6b3994ead57405823477843736df58))


### Bug Fixes

* **docs:** add internal, experimental, and beta markers ([#63](https://github.com/sanity-io/blueprints-node/issues/63)) ([01140a9](https://github.com/sanity-io/blueprints-node/commit/01140a94950c0c68300092adbbe2be5b20ce4af3))
* **docs:** typedoc optimization and organization ([#65](https://github.com/sanity-io/blueprints-node/issues/65)) ([fb9dd77](https://github.com/sanity-io/blueprints-node/commit/fb9dd773638a23ebf1f993deb6f756aa8cd46352))
* Ensure resources have proper lifecycle type ([#60](https://github.com/sanity-io/blueprints-node/issues/60)) ([66e5594](https://github.com/sanity-io/blueprints-node/commit/66e5594d1c742f809ec769fa7c8cf5754bb4647c))

## [0.10.0](https://github.com/sanity-io/blueprints-node/compare/v0.9.0...v0.10.0) (2026-01-27)


### Features

* Add detach resource lifecycle support ([#58](https://github.com/sanity-io/blueprints-node/issues/58)) ([4b3b262](https://github.com/sanity-io/blueprints-node/commit/4b3b262e5bd9a0e4f328110890838daef03cb1f2))


### Bug Fixes

* Allow project in function resource and make webhook dataset required ([#57](https://github.com/sanity-io/blueprints-node/issues/57)) ([8fb1aca](https://github.com/sanity-io/blueprints-node/commit/8fb1aca3055349d787f230e4e40fa7a45775754d))

## [0.9.0](https://github.com/sanity-io/blueprints-node/compare/v0.8.0...v0.9.0) (2026-01-26)


### Features

* defineScheduledFunction ([#41](https://github.com/sanity-io/blueprints-node/issues/41)) ([e7b3ae5](https://github.com/sanity-io/blueprints-node/commit/e7b3ae5fdcea79cc4f4f9c8d00f10bea59a42499))


### Bug Fixes

* **deps:** npm vulnerability warnings ([#53](https://github.com/sanity-io/blueprints-node/issues/53)) ([e38c511](https://github.com/sanity-io/blueprints-node/commit/e38c5118ef900a7e9a733b0f1d7c7ef501b731d5))

## [0.8.0](https://github.com/sanity-io/blueprints-node/compare/v0.7.1...v0.8.0) (2026-01-21)


### Features

* Add lifecycle to base resource type ([#48](https://github.com/sanity-io/blueprints-node/issues/48)) ([06e1381](https://github.com/sanity-io/blueprints-node/commit/06e13814ea70a2037a4c754ba61bb88eb949adbc))
* Add ownershipAction lifecycle property ([#49](https://github.com/sanity-io/blueprints-node/issues/49)) ([8532218](https://github.com/sanity-io/blueprints-node/commit/853221883e159cd8a87c5b7ae1a0122948fce856))
* add robot token to defineFunction ([#44](https://github.com/sanity-io/blueprints-node/issues/44)) ([e937d31](https://github.com/sanity-io/blueprints-node/commit/e937d31eed3f0c344efcec04099c1507e8476137))
* Allow specifying a projectId for attachment and improve validation ([#51](https://github.com/sanity-io/blueprints-node/issues/51)) ([4c5e451](https://github.com/sanity-io/blueprints-node/commit/4c5e4511d364ac9f202d3e6aac3de806988e1c7a))
* Robot definer and validation ([#47](https://github.com/sanity-io/blueprints-node/issues/47)) ([0e71fe2](https://github.com/sanity-io/blueprints-node/commit/0e71fe2c795340a15221c8e2fda550832df474c3))


### Bug Fixes

* Improve code documentation ([#50](https://github.com/sanity-io/blueprints-node/issues/50)) ([ca6802f](https://github.com/sanity-io/blueprints-node/commit/ca6802f69e9543837115531566e19b4468654cd0))

## [0.7.1](https://github.com/sanity-io/blueprints-node/compare/v0.7.0...v0.7.1) (2025-12-17)


### Bug Fixes

* Mark apiVersion is required to match API ([#42](https://github.com/sanity-io/blueprints-node/issues/42)) ([4d8b796](https://github.com/sanity-io/blueprints-node/commit/4d8b79615930af3da76fd6d85338ce9a4504ad9e))

## [0.7.0](https://github.com/sanity-io/blueprints-node/compare/v0.6.0...v0.7.0) (2025-11-26)


### Features

* Improve validation when type is not known ([#39](https://github.com/sanity-io/blueprints-node/issues/39)) ([55cfe1c](https://github.com/sanity-io/blueprints-node/commit/55cfe1ce2ad31c9a29884897bfc08bb2860dd6a3))
* Split out validation logic to be used by other modules ([#37](https://github.com/sanity-io/blueprints-node/issues/37)) ([4fde938](https://github.com/sanity-io/blueprints-node/commit/4fde93864438fb784ef38d6c4ff8a8a9c81f524b))


### Bug Fixes

* Validate resource end result instead of input config ([#40](https://github.com/sanity-io/blueprints-node/issues/40)) ([c8ef821](https://github.com/sanity-io/blueprints-node/commit/c8ef821104e50b6e55e0b5c9c5aca315b2d300c5))

## [0.6.0](https://github.com/sanity-io/blueprints-node/compare/v0.5.0...v0.6.0) (2025-11-20)


### Features

* add support for `includeDrafts` to media library asset functions ([#34](https://github.com/sanity-io/blueprints-node/issues/34)) ([92ab40a](https://github.com/sanity-io/blueprints-node/commit/92ab40ae9cf0bb08e350049a7f92b781fe0303f6))

## [0.5.0](https://github.com/sanity-io/blueprints-node/compare/v0.4.2...v0.5.0) (2025-11-20)


### Features

* Add dataset definer function ([#27](https://github.com/sanity-io/blueprints-node/issues/27)) ([eb69a81](https://github.com/sanity-io/blueprints-node/commit/eb69a812575b1c4ee6eab0b6c00e0f8d3764aa84))
* Add role definers ([#31](https://github.com/sanity-io/blueprints-node/issues/31)) ([d9cb336](https://github.com/sanity-io/blueprints-node/commit/d9cb33636374c285d2e10e90ea076b0b243556a9))


### Bug Fixes

* function `name` is now a required part of the function resource types ([#30](https://github.com/sanity-io/blueprints-node/issues/30)) ([c86f0b5](https://github.com/sanity-io/blueprints-node/commit/c86f0b508e2e259dec3582c2909d2bc0304b4d26))
* Remove unused permission type ([#32](https://github.com/sanity-io/blueprints-node/issues/32)) ([d95732e](https://github.com/sanity-io/blueprints-node/commit/d95732e6f7affcfebd7b1c72e2461358e97e4b1e))

## [0.4.2](https://github.com/sanity-io/blueprints-node/compare/v0.4.1...v0.4.2) (2025-11-14)


### Bug Fixes

* Ensure webhooks types match expectations in provider ([#25](https://github.com/sanity-io/blueprints-node/issues/25)) ([13d083f](https://github.com/sanity-io/blueprints-node/commit/13d083f6706996178e06fa3ffb576b22598faf13))

## [0.4.1](https://github.com/sanity-io/blueprints-node/compare/v0.4.0...v0.4.1) (2025-11-05)


### Bug Fixes

* update function event.projection type to include wrapped curlies ([#22](https://github.com/sanity-io/blueprints-node/issues/22)) ([11516e2](https://github.com/sanity-io/blueprints-node/commit/11516e2e811b762fb66d00a04813a05646a31795))

## [0.4.0](https://github.com/sanity-io/blueprints-node/compare/v0.3.0...v0.4.0) (2025-10-31)


### Features

* Add define function for CORS Origins ([#21](https://github.com/sanity-io/blueprints-node/issues/21)) ([1697adb](https://github.com/sanity-io/blueprints-node/commit/1697adb746534c2314ae331625f2e8c58a7a9d8e))
* Add definer for webhooks ([#18](https://github.com/sanity-io/blueprints-node/issues/18)) ([6d38e93](https://github.com/sanity-io/blueprints-node/commit/6d38e9358be04437ad8dc5e896fd9aa9c6313b61))
* support for media library asset function ([#16](https://github.com/sanity-io/blueprints-node/issues/16)) ([95384eb](https://github.com/sanity-io/blueprints-node/commit/95384eb3f523be4ff9cc97ff8235165f4787b37c))


### Bug Fixes

* Move webhook types into types.ts file ([#20](https://github.com/sanity-io/blueprints-node/issues/20)) ([08941a0](https://github.com/sanity-io/blueprints-node/commit/08941a03c7433bd890c55b63c25acedc4275f4c8))

## [0.3.0](https://github.com/sanity-io/blueprints-node/compare/v0.2.0...v0.3.0) (2025-09-22)


### Features

* Support dataset scoping of function event sources ([#10](https://github.com/sanity-io/blueprints-node/issues/10)) ([51766ed](https://github.com/sanity-io/blueprints-node/commit/51766ed288ce93e9a820e67c85bd749bfc85999f))

## [0.2.0](https://github.com/sanity-io/blueprints-node/compare/v0.1.0...v0.2.0) (2025-08-20)


### Features

* Support new document change events (`create`, `delete`, `update`), plus `includeDrafts` and `includeAllVersions` filters ([#8](https://github.com/sanity-io/blueprints-node/issues/8)) ([f447d07](https://github.com/sanity-io/blueprints-node/commit/f447d07e75cbfa9ebb687f6d066adc81d658d538))

## [0.1.0](https://github.com/sanity-io/blueprints-node/compare/v0.0.1...v0.1.0) (2025-06-20)


### Features

* constrain event names to a type composed of specific string literals ([#5](https://github.com/sanity-io/blueprints-node/issues/5)) ([a522820](https://github.com/sanity-io/blueprints-node/commit/a522820b41c1d85d3a3738e2fc7c654b5ad9de95))

## 0.0.1 (2025-06-04)


### Bug Fixes

* less strict and type BlueprintModule ([847fcc1](https://github.com/sanity-io/blueprints-node/commit/847fcc17c4d034342eff43b466ba4c0b769d3291))


### Miscellaneous Chores

* release 0.0.1 ([1c305ca](https://github.com/sanity-io/blueprints-node/commit/1c305cab31fffff51869396153ba7fef47c361da))

## 0.0.1

- Initial release
