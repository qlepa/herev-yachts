import { homePageType } from './homePageType';
import { pageImageType } from './localized';
import { notificationRecipientsType } from './notificationRecipientsType';
import { postType } from './postType';
import { seoType } from './seoType';
import { siteSettingsType } from './siteSettingsType';
import { textPageType } from './textPageType';
import { uiStringsType } from './uiStringsType';

export const schemaTypes = [
  seoType,
  pageImageType,
  postType,
  homePageType,
  textPageType,
  siteSettingsType,
  uiStringsType,
  notificationRecipientsType,
];
