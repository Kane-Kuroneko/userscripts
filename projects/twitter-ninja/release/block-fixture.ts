export function installBlockFixture(mountUi = true) {
   const main = document.createElement(mountUi ? 'main' : 'div');
   main.dataset.tnRuntimeRoot = 'fixture';
   document.body.append(main);
   const users = new Map<string, boolean>();
   const listeners = new Set<() => void>();
   const state = { users, session: { user_id: '42' }, safeSearch: { fetchStatus: 'loaded', searchSettings: { optInBlocking: true } } };
   main.addEventListener('fixture-search-setting', event => {
      state.safeSearch.searchSettings.optInBlocking = (event as CustomEvent<boolean>).detail;
      listeners.forEach(notify => notify());
      // 设置页现在用 focus 重新读取搜索过滤，不再直接订这个 store。
      window.dispatchEvent(new Event('focus'));
   });
   const profiles = new Map<string, Record<string, unknown>>();
   const known = new Map<string, { users: { name?: string; profile_image_url_https?: string }[]; knownFollowersCount: number }>();
   const entities = {
      publish(id: string, value: boolean) {
         users.set(id, value);
         const profile = profiles.get(id);
         if (profile) profile.blocking = value;
         listeners.forEach(notify => notify());
      },
      action(id: string, blocked: boolean) {
         return async () => {
            const previous = users.get(id) ?? false;
            this.publish(id, blocked);
            const result = await fetch(`/i/api/1.1/blocks/${blocked ? 'create' : 'destroy'}.json`, { method: 'POST', body: new URLSearchParams({ user_id: id }) });
            const data = await result.json();
            if (!result.ok || data.id_str !== id) this.publish(id, previous);
            if (!result.ok) throw { status: result.status, errors: data.errors };
         };
      },
      select(_: unknown, id: string) {
         const profile = profiles.get(id);
         if (!profile && !users.has(id)) return undefined;
         return { ...(profile ?? {}), id_str: id, blocking: users.has(id) ? users.get(id) === true : profile?.blocking === true };
      },
      selectByScreenName(_: unknown, name: string) {
         const key = name.toLowerCase();
         const profile = [...profiles.values()].find(user => String(user.screen_name ?? '').toLowerCase() === key);
         return profile ? this.select(_, String(profile.id_str)) : undefined;
      },
      selectViewerUser() { return undefined; },
      fetchOneIfNeeded(id: string) { return () => this.publish(id, false); },
      fetchOneByScreenNameIfNeeded(name: string) {
         return async () => {
            const key = name.replace(/^@/, '').toLowerCase();
            const existing = [...profiles.values()].find(user => String(user.screen_name ?? '').toLowerCase() === key);
            if (existing && typeof existing.screen_name === 'string' && existing.profile_interstitial_type != null) return;
            const response = await fetch(`/i/api/graphql/fixture/UserByScreenName?${new URLSearchParams({ variables: JSON.stringify({ screen_name: key }) })}`);
            if (!response.ok) throw Error('fixture profile');
            const user = (await response.json())?.data?.user?.result;
            if (!user?.rest_id) return;
            const legacy = user.legacy ?? {};
            const perspectives = user.relationship_perspectives ?? {};
            const id = String(user.rest_id);
            const record: Record<string, unknown> = {
               id_str: id,
               screen_name: legacy.screen_name ?? user.core?.screen_name ?? key,
               name: user.core?.name ?? legacy.name ?? key,
               description: user.profile_bio?.description ?? legacy.description ?? '',
               profile_image_url_https: user.avatar?.image_url ?? legacy.profile_image_url_https ?? '',
               protected: (user.privacy?.protected ?? legacy.protected) === true,
               verified: Boolean(user.is_blue_verified || legacy.verified),
               profile_interstitial_type: legacy.profile_interstitial_type ?? '',
            };
            const followed = perspectives.following ?? legacy.following;
            const requested = perspectives.follow_request_sent ?? legacy.follow_request_sent;
            const followedBy = perspectives.followed_by ?? legacy.followed_by;
            const blockedBy = perspectives.blocked_by ?? legacy.blocked_by;
            const blocking = perspectives.blocking ?? legacy.blocking;
            if (typeof followed === 'boolean') record.following = followed;
            if (typeof requested === 'boolean') record.follow_request_sent = requested;
            if (typeof followedBy === 'boolean') record.followed_by = followedBy;
            if (typeof blockedBy === 'boolean') record.blocked_by = blockedBy;
            if (!users.has(id) && typeof blocking === 'boolean') record.blocking = blocking;
            const followers = user.relationship_counts?.followers ?? legacy.followers_count;
            const friends = user.relationship_counts?.following ?? legacy.friends_count;
            if (typeof followers === 'number') record.followers_count = followers;
            if (typeof friends === 'number') record.friends_count = friends;
            const withheld = user.withheld_in_countries ?? legacy.withheld_in_countries;
            if (Array.isArray(withheld)) record.withheld_in_countries = withheld;
            profiles.set(id, { ...(profiles.get(id) ?? {}), ...record });
            if (users.has(id)) profiles.get(id)!.blocking = users.get(id);
         };
      },
      follow(id: string) {
         return async () => {
            const response = await fetch('/i/api/1.1/friendships/create.json', { method: 'POST', body: new URLSearchParams({ user_id: id }) });
            if (!response.ok) throw Error('fixture denied');
            const profile = profiles.get(id);
            if (!profile) return;
            if (profile.protected === true) profile.follow_request_sent = true;
            else profile.following = true;
         };
      },
      unfollow(id: string) {
         return async () => {
            const response = await fetch('/i/api/1.1/friendships/destroy.json', { method: 'POST', body: new URLSearchParams({ user_id: id }) });
            if (!response.ok) throw Error('fixture denied');
            const profile = profiles.get(id);
            if (!profile) return;
            profile.following = false;
            profile.follow_request_sent = false;
         };
      },
      cancelPendingFollow(id: string) {
         return async () => {
            const response = await fetch('/i/api/1.1/friendships/cancel.json', { method: 'POST', body: new URLSearchParams({ user_id: id }) });
            if (!response.ok) throw Error('fixture denied');
            const profile = profiles.get(id);
            if (profile) profile.follow_request_sent = false;
         };
      },
      block(id: string) { return this.action(id, true); },
      unblock(id: string) { return this.action(id, false); },
   };
   const knownFollowers = {
      fetchKnown(userId: string) {
         const action = 'FETCH_KNOWN_FOLLOWERS';
         const endpoint = 'fetchFollowersYouFollow';
         void action;
         void endpoint;
         return async () => {
            if (known.has(userId)) return;
            const response = await fetch(`/i/api/1.1/friends/following/list.json?${new URLSearchParams({ user_id: userId, count: '3', with_total_count: 'true' })}`);
            const data = await response.json();
            if (!Array.isArray(data?.users) || typeof data.total_count !== 'number') throw Error('Missing follower context');
            known.set(userId, { users: data.users, knownFollowersCount: data.total_count });
         };
      },
      selectKnownUsers(_: unknown, userId: string) {
         return (known.get(userId)?.users ?? []).filter(user => user.profile_image_url_https && user.name);
      },
      selectKnownCount(_: unknown, userId: string) {
         return known.get(userId)?.knownFollowersCount;
      },
   };
   const store = {
      dispatch(run: Function) { return run(null, null, { api: { withEndpoint(factory: Function) { return factory(); }, apiClient: {
         async graphQL(operation: { operationName: string }, variables: object) {
            const response = await fetch(`/i/api/graphql/${(operation as { queryId?: string }).queryId ?? 'fixture-query'}/${operation.operationName}?${new URLSearchParams({ variables: JSON.stringify(variables) })}`);
            return response.json();
         },
      } } }); }, getState() { return state; },
      subscribe(notify: () => void) { listeners.add(notify); return () => listeners.delete(notify); },
   };
   main.addEventListener('fixture-native-block', event => entities.publish('456', (event as CustomEvent<boolean>).detail));
   const page = window as unknown as { React: typeof import('react'); ReactDOM: typeof import('react-dom/client') };
   const reactModule = {
      createElement(...args: any[]) { return Reflect.apply(page.React.createElement, page.React, args); },
      createContext(...args: any[]) { return Reflect.apply(page.React.createContext, page.React, args); },
      useSyncExternalStore(...args: any[]) { return Reflect.apply(page.React.useSyncExternalStore, page.React, args); },
   };
   const rendererModule = { createRoot(...args: any[]) { return Reflect.apply(page.ReactDOM.createRoot, page.ReactDOM, args); } };
   let context: import('react').Context<null>;
   Object.assign(main, { '__reactFiber$fixture': { type: { $$typeof: Symbol.for('react.context'), get Provider() { return (context ??= page.React.createContext(null)).Provider; } }, memoizedProps: { value: { store } } } });
   const cached = new Set(['100']);
   const tweets = new Map<string, { id_str: string; favorited: boolean; bookmarked: boolean; favorite_count: number; retweeted: boolean; retweet_count: number }>();
   for (const id of ['100', '101', '102']) tweets.set(id, { id_str: id, favorited: false, bookmarked: false, favorite_count: id === '100' ? 9 : 0, retweeted: false, retweet_count: 0 });
   function setTweet(id: string, patch: { favorited?: boolean; bookmarked?: boolean; retweeted?: boolean }) {
      const tweet = tweets.get(id);
      if (!tweet) return;
      let changed = false;
      if (patch.favorited !== undefined && patch.favorited !== tweet.favorited) {
         tweet.favorite_count = Math.max(0, tweet.favorite_count + (patch.favorited ? 1 : -1));
         tweet.favorited = patch.favorited;
         changed = true;
      }
      if (patch.bookmarked !== undefined && patch.bookmarked !== tweet.bookmarked) {
         tweet.bookmarked = patch.bookmarked;
         changed = true;
      }
      if (patch.retweeted !== undefined && patch.retweeted !== tweet.retweeted) {
         tweet.retweet_count = Math.max(0, tweet.retweet_count + (patch.retweeted ? 1 : -1));
         tweet.retweeted = patch.retweeted;
         changed = true;
      }
      if (changed) listeners.forEach(notify => notify());
   }
   const tweetEntities = {
      select(_: unknown, id: string) { return tweets.get(id); },
      like(id: string) { return () => setTweet(id, { favorited: true }); },
      unlike(id: string) { return () => setTweet(id, { favorited: false }); },
      bookmark(id: string) { return () => setTweet(id, { bookmarked: true }); },
      unbookmark(id: string) { return () => setTweet(id, { bookmarked: false }); },
      retweet(id: string) { return () => setTweet(id, { retweeted: true }); },
      unretweet(id: string) { return () => setTweet(id, { retweeted: false }); },
      fetchOneIfNeeded(id: string) { return async () => { cached.add(id); }; },
      selectHydrated(_: unknown, id: string) {
         return cached.has(id) ? { id_str: id, user: { id_str: id === '100' ? '42' : '456' }, conversation_id_str: id === '100' ? id : '99' } : undefined;
      },
   };
   Object.assign(tweetEntities, {
      fetchManyIfNeeded(ids: string[]) { return () => ids.forEach(id => cached.add(id)); },
      fetchOneIfNeeded(id: string) {
         return async () => {
            main.dataset.menuFetches = (main.dataset.menuFetches ?? '') + id + ';';
            await new Promise(resolve => main.addEventListener('release-menu', resolve, { once: true }));
            cached.add(id);
         };
      },
   });
   const menuModule = {
      A({ tweet }: { tweet: { id_str: string } }) {
         return page.React.createElement('button', {
            'data-testid': 'caret', className: 'tn-item-icon', onClick() { main.dataset.menuClicks = (main.dataset.menuClicks ?? '') + tweet.id_str + ';'; },
         }, 'More');
      },
   };
   const chunks: unknown[] = [];
   const modules: Record<string, unknown> = {
         conversation: { Ay({ focalTweetId }: { focalTweetId: string }) { return {
            timelineId: `conversation-${focalTweetId}`, context: 'FETCH_PERMALINK_CONVERSATION_GRAPHQL',
            getCreationOptions() { return { network: {
               getEndpoint() { return ({ async fetchTweetDetail(params: object) {
                  const response = await fetch(`/i/api/graphql/fixture/TweetDetail?${new URLSearchParams({ variables: JSON.stringify(params) })}`);
                  return (await response.json()).data.threaded_conversation_with_injections_v2;
               } }).fetchTweetDetail; },
               getEndpointParams(params: object) { return params; },
            } }; },
         }; } },
         profile() { return { fetchManyUsersByScreenName() {}, async fetchOneUserByScreenName(params: { screen_name: string }) {
            const response = await fetch(`/i/api/graphql/fixture/UserByScreenName?${new URLSearchParams({ variables: JSON.stringify(params) })}`);
            const user = (await response.json()).data.user.result;
            return { result: user.rest_id, entities: { users: { [user.rest_id]: { id_str: user.rest_id, ...user.legacy, ...user.relationship_perspectives } } } };
         } }; },
         search() { return { fetchExplore() {}, async fetchSearchGraphQL(params: object) {
            const response = await fetch(`/i/api/graphql/fixture-search/SearchTimeline?${new URLSearchParams({ variables: JSON.stringify(params) })}`);
            return (await response.json()).search_by_raw_query.search_timeline.timeline;
         } }; },
         followers() { return { fetchPendingFollowers() {}, async fetchFollowersYouFollow(params: Record<string, string>) {
            const response = await fetch(`/i/api/1.1/friends/following/list.json?${new URLSearchParams(params)}`);
            const data = await response.json();
            return { result: { users: Object.keys(data.users), total_count: data.total_count }, entities: { users: data.users } };
         } }; },
         TweetDetail: { operationName: 'TweetDetail', queryId: 'fixture-tweet-detail', operationType: 'query' },
         UserByScreenName: { operationName: 'UserByScreenName', queryId: 'fixture-user-by-screen-name', operationType: 'query' },
         UserTweets: { operationName: 'UserTweets', queryId: 'fixture-user-tweets', operationType: 'query' },
         FavoriteTweet: { operationName: 'FavoriteTweet', queryId: 'fixture-favorite', operationType: 'mutation' },
         UnfavoriteTweet: { operationName: 'UnfavoriteTweet', queryId: 'fixture-unfavorite', operationType: 'mutation' },
         808098: { operationName: 'SearchTimeline', queryId: 'fixture-search', operationType: 'query' },
         902873: { a6({ tweetId, displayBlocked }: { tweetId: string; displayBlocked: boolean }) { return displayBlocked && page.React.createElement('article', { 'data-testid': 'tweet' }, `row-${tweetId}`); } },
         41738: { Ay: entities }, knownFollowers, 174394: reactModule, 267288: rendererModule, 432623: menuModule, 140401: { A: tweetEntities },
         553842: { bo() { return false; } }, 704098: { Fm() { return false; } }, 314896: { eN() { return false; } }, 880611: { Y9() { return false; } }, 730518: { hz() { return null; } },
   };
   const loaded: Record<string, { exports?: unknown }> = Object.fromEntries(Object.entries(modules).map(([id, exports]) => [id, { exports }]));
   main.addEventListener('fixture-react-ready', event => {
      loaded['174394'].exports = (event as CustomEvent<boolean>).detail ? reactModule : undefined;
      main.append(document.createComment('runtime changed'));
   });
   const load = Object.assign((id: number | string) => {
      const key = String(id);
      if (!loaded[key]) loaded[key] = { exports: modules[key] };
      return loaded[key].exports;
   }, { c: loaded });
   chunks.push = (...entries: any[]) => {
      for (const entry of entries) entry[2](load);
      return entries.length;
   };
   Object.assign(window, { webpackChunk_twitter_responsive_web: chunks });
}
