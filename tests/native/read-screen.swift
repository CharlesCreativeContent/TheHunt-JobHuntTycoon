// Prints the text found in a screenshot: read-screen shot.png fast|accurate
import AppKit
import Vision

let image = NSImage(contentsOfFile: CommandLine.arguments[1])!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
let request = VNRecognizeTextRequest()
request.recognitionLevel = CommandLine.arguments[2] == "fast" ? .fast : .accurate
request.usesLanguageCorrection = false
request.recognitionLanguages = ["en-US"]
try VNImageRequestHandler(cgImage: image).perform([request])
for found in request.results ?? [] { print(found.topCandidates(1).first?.string ?? "") }
