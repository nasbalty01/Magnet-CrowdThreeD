# Platform build

The standalone build has no SDK request, tracking, accounts or ads. Use `npm.cmd run build -- --mode crazygames` for the opt-in CrazyGames variant. It loads the official SDK script, initializes SDK Data storage and emits game loading and gameplay lifecycle events. An unavailable SDK leaves gameplay available with a storage warning. The vertical slice has no ad call sites, advertiser hooks or rewarded progression.

- [SDK initialization](https://docs.crazygames.com/sdk/intro/)
- [Game lifecycle](https://docs.crazygames.com/sdk/game/)
- [Data module](https://docs.crazygames.com/sdk/data/)
- [Technical requirements](https://docs.crazygames.com/requirements/technical/)
- [Game cover requirements](https://docs.crazygames.com/requirements/cover/)

Before submission, validate the SDK variant in the developer portal's preview and confirm storage settings, iframe focus, account transitions, mobile devices and cover media. Full Launch ad behavior and the production publication gates remain future work.

