import { HttpStatus, Injectable, ParseUUIDPipe } from '@nestjs/common';

/**
 * Route ids. A malformed id answers the same 404 as an unknown one:
 * either way there is no resource at this address, and the client doesn't need to tell them apart.
 */
@Injectable()
export class ParseIdPipe extends ParseUUIDPipe {
    constructor() {
        super({ errorHttpStatusCode: HttpStatus.NOT_FOUND });
    }
}
