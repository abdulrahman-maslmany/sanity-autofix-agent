// web/src/services/sanityService.ts
import {sanityClient} from '../lib/sanity.ts'
import {logger} from '../lib/logger.ts'

export interface VehicleContext {
  make: string
  model: string
  year?: number
  issueDescription: string
}

export interface PartRecommendation {
  _id: string
  name: string
  partNumber: string
  price?: number
  compatibleVehicles?: string[]
}

export class SanityService {
  /**
   * Fetches compatible auto parts based on vehicle context and symptoms
   * ✅ Parameterized query to prevent string interpolation issues
   */
  async findCompatibleParts(context: VehicleContext): Promise<PartRecommendation[]> {
    const query = `*[_type == "part" && (
      $model in compatibleModels[] ||
      $make in compatibleMakes[]
    )][0...5] {
      _id,
      name,
      partNumber,
      price,
      "compatibleVehicles": compatibleModels
    }`

    try {
      logger.info('Fetching compatible parts from Sanity', {context})
      const parts = await sanityClient.fetch<PartRecommendation[]>(query, {
        model: context.model.toLowerCase(),
        make: context.make.toLowerCase(),
      })
      return parts || []
    } catch (error) {
      logger.error('Failed to query Sanity parts', {error: String(error)})
      return [] // Fallback gracefully if Sanity is down
    }
  }

  /**
   * Retrieves verified troubleshooting steps for a vehicle make and symptom
   */
  async getTroubleshootingGuide(make: string, issue: string): Promise<string | null> {
    const query = `*[_type == "troubleshoot" && make match $make && symptom match $issue][0].steps`
    try {
      const guide = await sanityClient.fetch<string | null>(query, {make, issue})
      return guide || null
    } catch (error) {
      logger.error('Failed to fetch troubleshooting guide', {error: String(error)})
      return null
    }
  }
}

export const sanityService = new SanityService()
