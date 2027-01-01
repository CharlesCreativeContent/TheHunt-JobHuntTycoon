// Prints the text found in a screenshot: swift read-screen.swift shot.png
import AppKit
import Vision

let image = NSImage(contentsOfFile: CommandLine.arguments[1])!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
try VNImageRequestHandler(cgImage: image).perform([request])
for found in request.results ?? [] { print(found.topCandidates(1).first?.string ?? "") }
