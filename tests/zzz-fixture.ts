import type { ZzzCatalog } from '../api/_lib/zzz';

export const zzzFixture = {
  uid: 'FAKE-ACCOUNT',
  ttl: 7200,
  owner: { id: 'FAKE-ENKA-OWNER' },
  PlayerInfo: {
    SocialDetail: {
      Desc: 'Private signature',
      ProfileDetail: { Uid: 'FAKE-ACCOUNT', Nickname: 'Example Proxy', Level: 45, ProfileId: 77 },
    },
    ShowcaseDetail: {
      AvatarList: [{
        Id: 91,
        Level: 50,
        TalentLevel: 2,
        ObtainmentTimestamp: 1234,
        Weapon: { Uid: 'FAKE-WEAPON', Id: 92, Level: 50, UpgradeLevel: 1, IsLocked: true },
        EquippedList: [{
          Slot: 1,
          Equipment: { Uid: 'FAKE-GEAR', Id: 93, Level: 12, RandomPropertyList: [{ PropertyId: 1 }] },
        }],
      }, { Id: 94, IsHidden: true, Level: 40 }],
    },
  },
};

export const zzzCatalog: ZzzCatalog = {
  avatars: { 91: { Name: 'agent_key', Rarity: 4 } },
  weapons: { 92: { ItemName: 'weapon_key', Rarity: 3 } },
  equipment: { Items: { 93: { SuitId: 95, Rarity: 4 } }, Suits: { 95: { Name: 'set_key' } } },
  locs: { en: { agent_key: 'Sample Agent', weapon_key: 'Sample Engine', set_key: 'Sample Set' } },
};
