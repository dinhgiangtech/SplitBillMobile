/* eslint-disable no-console */

interface InviteLinkData {
    id: string;
    groupName?: string;
    invitedBy?: string;
    expiresAt?: Date;
    type?: string;
}

export class InviteLinkUtils {
    /**
     * Parse group invite link and extract group code
     * @param link - The invite link (e.g., https://splitbill.app/g/ABC123)
     * @returns Group code or null if invalid
     */
    static parseShortInviteLink(link: string): InviteLinkData | null {
        try {
            // Extract the group code from the link
            const match = link.match(/(splitbill\.app|sb\.app)\/g\/([A-Za-z0-9]{6,8})/);
            if (!match || !match[2]) {
                return null;
            }

            const groupCode = match[2];
            
            // Return group code directly
            return {
                id: groupCode, // Group code
                type: 'code'
            };
        } catch (error) {
            return null;
        }
    }

    /**
     * Generate a short invite link using group code
     * @param groupCode - The group code (6-8 characters)
     * @returns Generated short invite link
     */
    static generateShortInviteLink(groupCode: string): string {
        return `https://splitbill.app/g/${groupCode}`;
    }

    /**
     * Validate if a string is a valid group code
     * @param code - The code to validate
     * @returns True if valid group code
     */
    static isValidGroupCode(code: string): boolean {
        // Group codes should be alphanumeric and 6-8 characters
        return /^[a-zA-Z0-9]{6,8}$/.test(code.trim());
    }

    /**
     * Validate if a string is a valid invite link
     * @param link - The link to validate
     * @returns True if valid invite link
     */
    static isValidInviteLink(link: string): boolean {
        return (link.includes('splitbill.app/g/') || link.includes('sb.app/g/')) && this.parseShortInviteLink(link) !== null;
    }

    /**
     * Extract group code from various input formats
     * @param input - Link or group code
     * @returns Object with type and extracted data
     */
    static extractGroupInfo(input: string): { type: 'short' | 'code' | 'invalid'; data: any } {
        const cleaned = input.trim();
        
        // Check if it's a short invite link with group code
        if (cleaned.includes('splitbill.app/g/') || cleaned.includes('sb.app/g/')) {
            const linkData = this.parseShortInviteLink(cleaned);
            return linkData ? { type: 'short', data: linkData } : { type: 'invalid', data: null };
        }
        
        // Check if it's just a group code (6-8 alphanumeric characters)
        if (this.isValidGroupCode(cleaned)) {
            return { type: 'code', data: cleaned };
        }
        
        return { type: 'invalid', data: null };
    }

    /**
     * Create a sample invite link for testing
     * @param groupCode - Group code
     * @param groupName - Group name
     * @returns Sample invite link
     */
    static createSampleLink(groupCode: string, groupName: string): string {
        return this.generateShortInviteLink(groupCode);
    }
}

export type { InviteLinkData };
