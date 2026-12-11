declare namespace App {
	interface AuthInfo {
		id: string | undefined;
		username: string | undefined;
		loggedIn: bool
	}

	interface Locals {
		user: AuthInfo;
	}
}