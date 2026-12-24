import PublicLayout from './(public)/layout';
import NotFound from './(public)/not-found';

export const metadata = { title: 'Хуудас олдсонгүй' };

/** An address that matches no page at all: the same page, with the menu and footer around it. */
export default function RootNotFound() {
  return <PublicLayout><NotFound /></PublicLayout>;
}
